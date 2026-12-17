import { Award, GraduationCap, Lightbulb, Target } from "lucide-react";
import { getConsultants } from "@/lib/magister/courses";
import { ConsultantCarousel } from "./consultant-carousel";
import { pillars, type Pillar } from "./home-content";
import { Mark, SectionHeading } from "./ui";

const pillarIcons: Record<Pillar["icon"], typeof Target> = {
  target: Target,
  experts: GraduationCap,
  idea: Lightbulb,
  award: Award,
};

export async function EspecialistasSection() {
  const consultants = await getConsultants();
  return (
    <section
      id="especialistas"
      className="relative scroll-mt-24 overflow-hidden bg-mg-lilac bg-[radial-gradient(rgba(132,67,234,0.14)_1.2px,transparent_1.2px)] bg-[length:22px_22px] py-20 desktop:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5">
        <SectionHeading
          title={
            <>
              Um time de <Mark>especialistas</Mark> a serviço da sua formação
            </>
          }
          description={`${consultants.length} consultores especialistas — mestres, doutores e referências da educação brasileira — criam cursos para os desafios reais da sala de aula.`}
        />

        {/* Numbered steps on a dashed trail (desktop), each card with its own track color */}
        <ol className="relative mx-auto mt-16 grid max-w-[1080px] gap-5 tablet:grid-cols-2 desktop:grid-cols-4">
          <span
            className="mg-dash-line pointer-events-none absolute top-[27px] right-[12%] left-[12%] hidden h-[2px] desktop:block"
            aria-hidden="true"
          />
          {pillars.map((pillar, i) => {
            const Icon = pillarIcons[pillar.icon];
            return (
              <li key={pillar.title} className="relative flex flex-col" data-animate="fadeUp" data-delay={i * 120}>
                <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-white text-[18px] font-bold text-mg-purple shadow-[0_12px_28px_-14px_rgba(60,20,140,0.6)] ring-[6px] ring-mg-lilac">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="group mt-6 flex flex-1 flex-col rounded-[28px] border border-mg-line bg-white p-7 shadow-[0_20px_40px_-34px_rgba(60,20,140,0.5)] transition-transform duration-300 hover:-translate-y-1">
                  <span
                    className="grid size-14 -rotate-6 place-items-center rounded-[18px] text-white shadow-[0_14px_28px_-14px_rgba(60,20,140,0.7)] transition-transform duration-300 group-hover:rotate-0"
                    style={{ backgroundImage: pillar.gradient }}
                  >
                    <Icon className="size-6" strokeWidth={2} />
                  </span>
                  <h3 className="mt-6 text-[19px] font-bold leading-tight text-mg-ink">{pillar.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-mg-muted">{pillar.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-16" data-animate="fadeUp">
        <ConsultantCarousel consultants={consultants} />
      </div>
    </section>
  );
}
