import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrilhaPage } from "@/components/sites/magister/trilha/trilha-page";
import { getTrilha, getTrilhas } from "@/lib/magister/courses";

interface Props {
  params: Promise<{ trilha: string }>;
}

// Tracks live at build time. A server also renders one created later on its first visit; any other
// top-level path is a 404.
export async function generateStaticParams() {
  return (await getTrilhas()).map((trilha) => ({ trilha: trilha.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trilha = await getTrilha((await params).trilha);
  if (!trilha) return {};
  const title = `Trilha ${trilha.title} - Sapion Magister`;
  return {
    title,
    description: trilha.description,
    openGraph: { type: "website", locale: "pt_BR", siteName: "Sapion Magister", title, description: trilha.description },
  };
}

export default async function Page({ params }: Props) {
  const trilha = await getTrilha((await params).trilha);
  if (!trilha) notFound();
  // Keyed so client components (entrance animations, carousels) reset between tracks.
  return <TrilhaPage key={trilha.slug} trilha={trilha} />;
}
