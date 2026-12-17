"use client";

import { useState, type FormEvent } from "react";

/** Inbox of the sales team: every proposal request from the site ends up here. */
export const salesEmail = "comercial@sapion.com.br";

/**
 * `email`: there is no endpoint, so the request was handed to the visitor's mail app, addressed to
 * `salesEmail`. `unconfigured`: there is no endpoint and the form has no e-mail fallback.
 */
export type LeadStatus = "idle" | "sending" | "sent" | "error" | "email" | "unconfigured";

/**
 * Endpoints receive the form fields plus `origem` and `assunto` as JSON in a POST, and confirm with
 * `{ "success": true }`. Set them in the environment:
 * NEXT_PUBLIC_CONTACT_ENDPOINT (proposals, contact and material downloads; must deliver to
 * `salesEmail`) and NEXT_PUBLIC_NEWSLETTER_ENDPOINT (newsletter sign-ups).
 * The first one is the Google Apps Script in scripts/lead-inbox.
 */
export const leadEndpoints = {
  contact: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT,
  newsletter: process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT,
};

export const leadMessages: Record<"error" | "unconfigured", string> = {
  error: "Não foi possível enviar. Tente novamente.",
  unconfigured: "O envio deste formulário ainda não está configurado.",
};

/** Fields written in the e-mail, in this order. */
const emailLabels: Record<string, string> = {
  nome: "Nome",
  email: "E-mail",
  celular: "Celular",
  cargo: "Cargo",
  municipio: "Município",
  uf: "UF",
  instituicao: "Instituição",
  tipo_instituicao: "Tipo da instituição",
  interesse: "Interesse",
  observacoes: "Observações",
  mensagem: "Mensagem",
};

export interface EmailDraft {
  /** `mailto:` link with the recipient, subject and body filled in. */
  href: string;
  text: string;
}

function createEmailDraft(fields: Record<string, FormDataEntryValue>, subject: string): EmailDraft {
  const text = Object.entries(emailLabels)
    .filter(([name]) => fields[name])
    .map(([name, label]) => `${label}: ${fields[name]}`)
    .join("\r\n");
  return {
    text,
    href: `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
  };
}

/** How long to wait for the endpoint before telling the visitor it failed. */
const TIMEOUT_MS = 15_000;

/** Apps Script always answers 200, even on failure, so only the body tells whether the lead was received. */
async function wasAccepted(response: Response): Promise<boolean> {
  if (!response.ok) return false;
  const body: { success?: unknown } | null = await response.json().catch(() => null);
  return body?.success === true;
}

interface LeadFormOptions {
  /** Subject of the e-mail the sales team receives; the city is appended when the form has one. */
  subject?: string;
  /** Without an endpoint, or when it fails, offer a ready-to-send e-mail to the sales team. */
  emailFallback?: boolean;
}

/** Submits a form as JSON to `endpoint` and tracks the request status. */
export function useLeadForm(
  endpoint: string | undefined,
  origem: string,
  { subject, emailFallback = false }: LeadFormOptions = {},
) {
  const [status, setStatus] = useState<LeadStatus>("idle");
  const [draft, setDraft] = useState<EmailDraft | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const fullSubject = subject && fields.municipio ? `${subject} - ${fields.municipio}/${fields.uf}` : subject;
    const emailDraft = emailFallback && fullSubject ? createEmailDraft(fields, fullSubject) : null;
    setDraft(emailDraft);

    if (!endpoint) {
      if (emailDraft) window.location.href = emailDraft.href;
      setStatus(emailDraft ? "email" : "unconfigured");
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        // No Content-Type on purpose: application/json triggers a CORS preflight, which Apps Script does not answer.
        body: JSON.stringify({ ...fields, origem, assunto: fullSubject }),
      });
      if (!(await wasAccepted(response))) throw new Error(String(response.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return { status, draft, onSubmit };
}
