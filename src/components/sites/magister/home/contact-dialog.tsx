"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { usePageScrollLock } from "@/hooks/use-page-scroll-lock";
import { cn } from "@/lib/utils";
import { CloseIcon } from "../icons";
import { LeadEmailHandoff, LeadError, LeadSent } from "./lead-result";
import { inputClass as field, Magis } from "./ui";
import { leadEndpoints, useLeadForm } from "./use-lead-form";

const states = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

/**
 * Content of the dialog: the request form, then the outcome in its place. Mounted with the popup,
 * so reopening the dialog always starts from an empty form.
 */
function ProposalRequest({ interest }: { interest?: string }) {
  const { status, draft, onSubmit } = useLeadForm(leadEndpoints.contact, "popup-solicitar-proposta", {
    subject: "Solicitação de proposta",
    emailFallback: true,
  });

  if (status === "sent" || (status === "email" && draft)) {
    return (
      <>
        <Dialog.Title className="sr-only">Solicitação de proposta</Dialog.Title>
        {status === "email" && draft ? (
          <LeadEmailHandoff draft={draft} />
        ) : (
          <LeadSent
            title="Solicitação enviada!"
            description="Nossa equipe comercial vai entrar em contato pelo e-mail que você informou."
          />
        )}
      </>
    );
  }

  return (
    <>
      <Dialog.Title className="pr-12 text-[26px] leading-tight font-bold text-balance tablet:text-[28px]">
        Leve a Sapion Magister para sua rede
      </Dialog.Title>
      <Dialog.Description className="mt-3 mb-6 text-[16px] leading-[1.6] text-mg-muted">
        Preencha as informações iniciais e nossa equipe comercial entra em contato para montar uma proposta de acordo
        com o seu município.
      </Dialog.Description>
      <form onSubmit={onSubmit} className="grid gap-3 tablet:grid-cols-2">
        {interest && <input type="hidden" name="interesse" value={interest} />}
        <input
          name="nome"
          required
          placeholder="Nome"
          aria-label="Nome"
          autoComplete="name"
          className={cn(field, "tablet:col-span-2")}
        />
        <input
          name="email"
          type="email"
          required
          placeholder="E-mail"
          aria-label="E-mail"
          autoComplete="email"
          className={field}
        />
        <input
          name="cargo"
          required
          placeholder="Cargo"
          aria-label="Cargo"
          autoComplete="organization-title"
          className={field}
        />
        <div className="grid grid-cols-[1fr_104px] gap-3 tablet:col-span-2">
          <input
            name="municipio"
            required
            placeholder="Município"
            aria-label="Município"
            autoComplete="address-level2"
            className={field}
          />
          <div className="relative">
            <select
              name="uf"
              required
              defaultValue=""
              aria-label="UF"
              autoComplete="address-level1"
              className={cn(field, "appearance-none pr-9 invalid:text-mg-muted/70")}
            >
              <option value="" disabled>
                UF
              </option>
              {states.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-mg-muted" />
          </div>
        </div>
        {/* The limit keeps the e-mail fallback within the length mail apps accept in a mailto link. */}
        <textarea
          name="observacoes"
          rows={3}
          maxLength={1000}
          placeholder="Observações (opcional)"
          aria-label="Observações (opcional)"
          className={cn(field, "tablet:col-span-2")}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-mg-purple py-4 text-[16px] font-semibold text-white transition-colors duration-300 hover:bg-[#7433d9] disabled:opacity-70 tablet:col-span-2"
        >
          {status === "sending" ? "Enviando…" : "Solicitar proposta"}
        </button>
        {status === "error" && <LeadError draft={draft} className="text-mg-muted tablet:col-span-2" />}
      </form>
    </>
  );
}

/**
 * Main call to action of the site: a trigger button plus the proposal request dialog it opens.
 * `interest` tells the sales team which track the visitor was looking at.
 */
export function ContactDialog({
  className,
  interest,
  children,
}: {
  className?: string;
  interest?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  usePageScrollLock(open);

  return (
    // Focus is trapped by Base UI; the page scroll lock is ours (see usePageScrollLock).
    <Dialog.Root open={open} onOpenChange={setOpen} modal="trap-focus">
      <Dialog.Trigger className={className}>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-mg-night/60 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-[100] flex overflow-y-auto px-4 pt-24 pb-6">
          <Dialog.Popup className="relative m-auto w-full max-w-[600px] rounded-[32px] bg-white p-6 text-left font-lexend text-mg-ink shadow-[0_40px_80px_-30px_rgba(26,11,69,0.6)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-[ending-style]:translate-y-4 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-8 data-[starting-style]:opacity-0 tablet:p-10">
            <Magis
              pose="piscando"
              sizes="130px"
              className="pointer-events-none absolute -top-[72px] right-6 w-[110px] tablet:-top-[86px] tablet:w-[130px]"
            />
            <ProposalRequest interest={interest} />
            {/* Last in the DOM so the dialog opens with the focus on the first field. */}
            <Dialog.Close
              aria-label="Fechar"
              className="absolute top-5 right-5 z-10 grid size-10 place-items-center rounded-full bg-mg-lilac text-mg-purple transition-colors hover:bg-mg-line"
            >
              <CloseIcon className="size-4 fill-current" />
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
