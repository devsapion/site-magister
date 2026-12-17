"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import type { ConsultantProfile } from "@/lib/magister/courses";
import { ConsultantDialog } from "./consultant-dialog";
import { Marquee } from "./ui";

/** Seconds each card takes to cross the marquee, so the pace holds as the team grows. */
const SECONDS_PER_CARD = 3.75;

/** Order drawn for each list, kept so that re-renders don't draw again. */
const drawnOrders = new WeakMap<ConsultantProfile[], ConsultantProfile[]>();

function shuffled(consultants: ConsultantProfile[]): ConsultantProfile[] {
  let order = drawnOrders.get(consultants);
  if (!order) {
    order = [...consultants];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    drawnOrders.set(consultants, order);
  }
  return order;
}

const subscribeToNothing = () => () => {};

/** Photo card of the carousel; the whole card opens the teacher's dialog. */
function ConsultantCard({
  consultant,
  photo,
  isCopy,
  onOpen,
}: {
  consultant: ConsultantProfile;
  photo: string;
  /** Card of the marquee's second copy: clickable, but skipped by the keyboard. */
  isCopy: boolean;
  onOpen: (opener: HTMLElement) => void;
}) {
  return (
    <figure className="group relative mr-4 h-[300px] w-[224px] shrink-0 overflow-hidden rounded-[26px] bg-mg-purple shadow-[0_20px_40px_-24px_rgba(60,20,140,0.6)] tablet:mr-5 tablet:h-[330px] tablet:w-[246px]">
      <Image
        src={photo}
        alt=""
        fill
        sizes="250px"
        className="object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
      />
      {/* The shade belongs to the caption, so it rises with longer biographies. */}
      <figcaption className="absolute inset-x-0 bottom-0 flex min-h-[60%] flex-col justify-end bg-[linear-gradient(180deg,rgba(61,11,138,0),rgba(61,11,138,0.6)_35%,rgba(43,8,100,0.96))] px-5 pt-16 pb-5 text-white">
        <p className="text-[17px] font-bold leading-tight">{consultant.name}</p>
        <p className="mt-1 text-[13px] leading-snug text-white/80">{consultant.bio}</p>
      </figcaption>
      <button
        type="button"
        onClick={(event) => onOpen(event.currentTarget)}
        tabIndex={isCopy ? -1 : undefined}
        aria-haspopup="dialog"
        aria-label={`Ver perfil e cursos de ${consultant.name}`}
        className="absolute inset-0 cursor-pointer rounded-[26px] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-mg-mint"
      >
        <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/90 text-mg-purple shadow-[0_8px_18px_-8px_rgba(30,10,90,0.6)] transition-transform duration-300 group-hover:rotate-90">
          <Plus className="size-5" aria-hidden="true" />
        </span>
      </button>
    </figure>
  );
}

/**
 * Teachers in a new random order on every page load, so the first cards aren't always the same people.
 * The draw happens in the browser because the published HTML is one static file for everyone; it
 * carries the platform's order, which `data-animate` keeps hidden until the scripts run.
 */
export function ConsultantCarousel({ consultants }: { consultants: ConsultantProfile[] }) {
  const order = useSyncExternalStore(
    subscribeToNothing,
    () => shuffled(consultants),
    () => consultants,
  );
  const [selected, setSelected] = useState<ConsultantProfile | null>(null);
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  // Tabbing to a card out of view scrolls the marquee; left like that, its loop would show a gap.
  const resetScroll = (event: FocusEvent<HTMLElement>) => {
    if (open || event.currentTarget.contains(event.relatedTarget)) return;
    event.currentTarget.firstElementChild?.scrollTo({ left: 0 });
  };

  return (
    <>
      <div onBlur={resetScroll}>
        <Marquee
          label="Consultores especialistas da Sapion Magister"
          durationS={order.length * SECONDS_PER_CARD}
          className={open ? "mg-marquee-paused" : undefined}
        >
          {(isCopy) =>
            order.map((consultant) => consultant.photo && (
              <ConsultantCard
                key={consultant.id}
                consultant={consultant}
                photo={consultant.photo}
                isCopy={isCopy}
                onOpen={(opener) => {
                  openerRef.current = opener;
                  setSelected(consultant);
                  setOpen(true);
                }}
              />
            ))
          }
        </Marquee>
      </div>
      <ConsultantDialog
        consultant={selected}
        open={open}
        onOpenChange={setOpen}
        onClosed={() => setSelected(null)}
        returnFocus={openerRef}
      />
    </>
  );
}
