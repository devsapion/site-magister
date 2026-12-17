import { getConsultants, getCoursesByTrilha, getTrilhas, type Trilha } from "@/lib/magister/courses";
import { CtaFinal } from "../home/cta-final";
import { FormacaoSection } from "../home/formacao";
import { PlanosSection } from "../home/planos";
import { ProvaSocialSection } from "../home/prova-social";
import { SiteShell } from "../home/site-shell";
import { TrilhaHero } from "./trilha-hero";
import { OutrasTrilhas, TrilhaCertificado, TrilhaCourses } from "./trilha-sections";

/** Template shared by the learning-track pages (/trilha-*), in the redesigned home's style. */
export async function TrilhaPage({ trilha }: { trilha: Trilha }) {
  const [courses, trilhas, consultants] = await Promise.all([
    getCoursesByTrilha(trilha.slug),
    getTrilhas(),
    getConsultants(),
  ]);
  const profiles = consultants.filter((person) => person.courses.some((course) => course.trilha.slug === trilha.slug));

  return (
    <SiteShell>
      {/* The hero stays pinned while the course sheet slides over it. */}
      <div className="relative">
        <TrilhaHero trilha={trilha} trilhaCount={trilhas.length} />
        <TrilhaCourses trilha={trilha} courses={courses} profiles={profiles} />
      </div>
      <TrilhaCertificado trilha={trilha} courses={courses.length} />
      <FormacaoSection />
      <ProvaSocialSection />
      <PlanosSection />
      <OutrasTrilhas trilhas={trilhas.filter((other) => other.slug !== trilha.slug)} />
      <CtaFinal />
    </SiteShell>
  );
}
