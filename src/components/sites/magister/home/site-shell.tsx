import type { ReactNode } from "react";
import { getTrilhas } from "@/lib/magister/courses";
import { RevealObserver } from "../reveal-observer";
import { GlassHeader } from "./glass-header";
import { homeNavItems } from "./home-content";
import { HomeFooter } from "./home-footer";

/** Frame of every redesigned page: glass header, footer and the entrance animations. */
export async function SiteShell({ children, header }: { children: ReactNode; header?: ReactNode }) {
  const trilhas = await getTrilhas();
  return (
    <div className="mg-home overflow-x-clip bg-white font-lexend text-mg-ink">
      <noscript>
        <style>{"[data-animate]{visibility:visible!important}"}</style>
      </noscript>
      {header ?? <GlassHeader links={homeNavItems(trilhas)} />}
      <main>{children}</main>
      <HomeFooter trilhas={trilhas} />
      <RevealObserver />
    </div>
  );
}
