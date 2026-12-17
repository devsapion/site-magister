"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { buttonStyles } from "./ui";
import { leadMessages, salesEmail, type EmailDraft } from "./use-lead-form";

function Result({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div role="status" className="mg-swap-in flex flex-col items-start gap-4">
      <span className="grid size-12 place-items-center rounded-full bg-mg-mint text-mg-ink">{icon}</span>
      <p className="text-[20px] font-bold">{title}</p>
      {children}
    </div>
  );
}

/** Replaces a form once the endpoint accepted it. Inherits the text color of the card it sits in. */
export function LeadSent({ title, description }: { title: string; description: string }) {
  return (
    <Result icon={<Check className="size-6" strokeWidth={3} />} title={title}>
      <p className="text-[15px] leading-[1.6] opacity-80">{description}</p>
    </Result>
  );
}

/**
 * Replaces a form that was handed to the visitor's mail app. The browser does not tell whether an
 * app opened, so the message can also be copied (webmail users usually have none).
 */
export function LeadEmailHandoff({ draft }: { draft: EmailDraft }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Para: ${salesEmail}\r\n\r\n${draft.text}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Result icon={<Mail className="size-6" strokeWidth={2.4} />} title="Falta só enviar o e-mail">
      <p className="text-[15px] leading-[1.6] opacity-80">
        Preparamos uma mensagem com os seus dados no seu aplicativo de e-mail. Confira e clique em enviar para que
        ela chegue à nossa equipe comercial.
      </p>
      <p className="text-[15px] leading-[1.6] opacity-80">
        O aplicativo não abriu? Copie a mensagem e envie para{" "}
        <a href={draft.href} className="font-semibold underline underline-offset-4">
          {salesEmail}
        </a>
        .
      </p>
      <button type="button" onClick={copy} className={cn(buttonStyles.base, buttonStyles.mint, "py-[13px]")}>
        {copied ? <Check className="size-[18px]" strokeWidth={3} /> : <Copy className="size-[18px]" />}
        {copied ? "Mensagem copiada" : "Copiar mensagem"}
      </button>
    </Result>
  );
}

/** The endpoint failed: the visitor can retry or send the same request by e-mail. */
export function LeadError({ draft, className }: { draft: EmailDraft | null; className?: string }) {
  return (
    <p role="alert" className={cn("text-[14px]", className)}>
      {leadMessages.error}
      {draft && (
        <>
          {" "}
          Se preferir,{" "}
          <a href={draft.href} className="font-semibold underline underline-offset-4">
            envie por e-mail
          </a>{" "}
          para {salesEmail}.
        </>
      )}
    </p>
  );
}
