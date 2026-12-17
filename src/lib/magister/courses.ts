import { cache } from "react";
import { fetchCatalog, type ApiConsultant, type ApiCourse } from "./catalog-api";

export interface Consultant {
  id: number;
  name: string;
  /** Start of the platform's biography, shown under the name. */
  bio: string;
  /** Null when the platform has no photo yet. */
  photo: string | null;
}

/** A consultant with everything their own dialog shows. */
export interface ConsultantProfile extends Consultant {
  /** The whole biography; `bio` is only its start. */
  biography: string;
  /** Courses they teach, in the platform's order. */
  courses: ConsultantCourse[];
}

export interface ConsultantCourse extends Pick<Course, "id" | "title" | "image"> {
  trilha: Pick<Trilha, "slug" | "title" | "href">;
}

/** Content counts shown on the course and in its "Grade e professores" dialog. */
export interface CourseStats {
  videos: number;
  ebooks: number;
  activities: number;
  extras: number;
}

export interface Lesson {
  id: number;
  title: string;
  /** Lesson category of the platform ("video", "ebook", "hands_on"...); see the course dialog. */
  type: string | null;
}

export interface CourseModule {
  id: number;
  title: string;
  lessons: Lesson[];
  /** Names of who teaches the module. */
  consultants: string[];
}

export interface Course {
  id: number;
  title: string;
  description: string;
  /** 16:9 artwork from the platform, or null when the course has none yet. */
  image: string | null;
  /** In study order. */
  modules: CourseModule[];
  stats: CourseStats;
  consultants: Consultant[];
}

export interface CatalogTotals extends Omit<CourseStats, "extras"> {
  courses: number;
  modules: number;
  consultants: number;
}

/** A learning track. Title, description and courses come from the platform; its colors and icon from `getTrilhaVisual`. */
export interface Trilha {
  /** "trilha-inovacao": also the path of its page. */
  slug: string;
  title: string;
  description: string;
  href: string;
  /** 1-based place in the platform's order. */
  position: number;
  totals: CatalogTotals;
}

interface Catalog {
  trilhas: (Trilha & { courses: Course[] })[];
  totals: CatalogTotals;
  consultants: ConsultantProfile[];
}

/** Longest description that still fits the cover of the course dialog. */
const DESCRIPTION_LIMIT = 360;

/** Longest biography shown under a teacher's name; beyond this it covers the face on the home cards. */
const BIO_LIMIT = 80;

/** Names typed differently on the platform. */
const nameFixes: Record<string, string> = { "Gisele de nadai": "Gisele de Nadai" };

/**
 * Whole sentences of `text` while they fit in `limit`; when not even the first one fits, cuts at
 * a word with "…". Same rule as the platform's catalog slides.
 */
function excerpt(text: string, limit: number): string {
  if (text.length <= limit) return text;

  let summary = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const candidate = summary ? `${summary} ${sentence}` : sentence;
    if (candidate.length > limit) break;
    summary = candidate;
  }
  // "Prof. Dr." alone is not a summary.
  if (summary.length >= limit * 0.4) return summary;

  return `${text.slice(0, text.lastIndexOf(" ", limit)).replace(/[\s,;:–-]+$/, "")}…`;
}

const toConsultant = (consultant: ApiConsultant): Consultant => ({
  id: consultant.id,
  name: nameFixes[consultant.name] ?? consultant.name,
  bio: excerpt(consultant.bio, BIO_LIMIT),
  photo: consultant.photo_url,
});

function toCourse(course: ApiCourse, consultants: Map<number, Consultant>): Course {
  const pick = (ids: number[]) => ids.flatMap((id) => consultants.get(id) ?? []);
  return {
    id: course.id,
    title: course.title,
    description: excerpt(course.description, DESCRIPTION_LIMIT),
    image: course.cover_url,
    modules: course.modules.map((module) => ({
      id: module.id,
      title: module.title,
      lessons: module.lessons.map(({ id, title, type }) => ({ id, title, type })),
      consultants: pick(module.consultant_ids).map((person) => person.name),
    })),
    stats: {
      videos: course.lesson_counts.video,
      ebooks: course.lesson_counts.reading,
      activities: course.lesson_counts.practice,
      extras: course.lesson_counts.extra,
    },
    consultants: pick(course.consultant_ids),
  };
}

function totalsOf(list: Course[]): CatalogTotals {
  const sum = (count: (course: Course) => number) => list.reduce((total, course) => total + count(course), 0);
  return {
    courses: list.length,
    modules: sum((course) => course.modules.length),
    videos: sum((course) => course.stats.videos),
    ebooks: sum((course) => course.stats.ebooks),
    activities: sum((course) => course.stats.activities),
    consultants: new Set(list.flatMap((course) => course.consultants.map((person) => person.id))).size,
  };
}

const getCatalog = cache(async (): Promise<Catalog> => {
  const api = await fetchCatalog();
  const consultants = new Map(api.consultants.map((consultant) => [consultant.id, toConsultant(consultant)]));
  const trilhas = api.trails.map((trail, i) => {
    const slug = `trilha-${trail.slug}`;
    const courses = trail.courses.map((course) => toCourse(course, consultants));
    return {
      slug,
      title: trail.name,
      description: trail.description,
      href: `/${slug}`,
      position: i + 1,
      totals: totalsOf(courses),
      courses,
    };
  });
  return {
    trilhas,
    totals: totalsOf(trilhas.flatMap((trilha) => trilha.courses)),
    consultants: api.consultants.map((consultant) => ({
      ...toConsultant(consultant),
      biography: consultant.bio,
      courses: trilhas.flatMap((trilha) =>
        trilha.courses
          .filter((course) => course.consultants.some((person) => person.id === consultant.id))
          .map(({ id, title, image }) => ({
            id,
            title,
            image,
            trilha: { slug: trilha.slug, title: trilha.title, href: trilha.href },
          })),
      ),
    })),
  };
});

/** Every learning track, in the platform's order. */
export async function getTrilhas(): Promise<Trilha[]> {
  return (await getCatalog()).trilhas;
}

export async function getTrilha(slug: string): Promise<Trilha | undefined> {
  return (await getTrilhas()).find((trilha) => trilha.slug === slug);
}

/** Courses of a track, in the platform's order. */
export async function getCoursesByTrilha(slug: string): Promise<Course[]> {
  return (await getCatalog()).trilhas.find((trilha) => trilha.slug === slug)?.courses ?? [];
}

/** Counts of the whole catalog; each track carries its own in `totals`. */
export async function getCatalogTotals(): Promise<CatalogTotals> {
  return (await getCatalog()).totals;
}

/** Everyone who teaches at least one course of the catalog. */
export async function getConsultants(): Promise<ConsultantProfile[]> {
  return (await getCatalog()).consultants;
}
