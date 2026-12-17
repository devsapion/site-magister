import { magisterApiUrl } from "./api-url";

/** Response of `GET /api/public/catalog` (PublicCatalogApi controller of the platform). */
export interface ApiCatalog {
  trails: ApiTrail[];
  consultants: ApiConsultant[];
}

export interface ApiTrail {
  id: number;
  /** Without the "trilha" prefix, e.g. "inovacao". */
  slug: string;
  name: string;
  description: string;
  courses: ApiCourse[];
}

export interface ApiCourse {
  id: number;
  title: string;
  description: string;
  cover_url: string | null;
  lesson_counts: { video: number; reading: number; practice: number; extra: number };
  consultant_ids: number[];
  modules: ApiModule[];
}

export interface ApiModule {
  id: number;
  title: string;
  consultant_ids: number[];
  lessons: { id: number; title: string; type: string | null }[];
}

export interface ApiConsultant {
  id: number;
  name: string;
  bio: string;
  photo_url: string | null;
}

/** How long a server-rendered page reuses the catalog before asking the platform again. */
const REVALIDATE_SECONDS = 3600;

/**
 * Loads the catalog from the platform. It throws when the platform is unreachable or answers with
 * no tracks: a failed build keeps the published site up, and a server keeps its last good page,
 * while a fallback would silently publish an empty or outdated catalog.
 */
export async function fetchCatalog(): Promise<ApiCatalog> {
  const url = new URL("/api/public/catalog", magisterApiUrl);
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Catalog API: ${url} answered ${response.status}`);

  const catalog = (await response.json()) as ApiCatalog;
  if (!catalog.trails?.length) throw new Error(`Catalog API: ${url} answered without any track`);
  return catalog;
}
