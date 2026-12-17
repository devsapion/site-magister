"use client";

import { Accordion } from "@base-ui/react/accordion";
import {
  BookOpen,
  ChevronDown,
  CirclePlay,
  ClipboardCheck,
  Compass,
  FileText,
  Film,
  Globe,
  Mic,
  Newspaper,
  PencilRuler,
} from "lucide-react";
import type { Course, Lesson } from "@/lib/magister/courses";
import type { TrilhaTheme } from "./course-dialog";

/** Lesson categories of the platform (lesson_category_helper.php), with the labels students see there. */
const lessonTypes: Record<string, { label: string; Icon: typeof CirclePlay }> = {
  video: { label: "Videoaula", Icon: CirclePlay },
  ebook: { label: "E-book", Icon: BookOpen },
  hands_on: { label: "Mão na massa", Icon: PencilRuler },
  deep_dive: { label: "Vá fundo", Icon: Compass },
  network: { label: "Tá na rede", Icon: Globe },
  text: { label: "Texto", Icon: FileText },
  podcast: { label: "Podcast", Icon: Mic },
  movie: { label: "Filme", Icon: Film },
  article: { label: "Artigo", Icon: Newspaper },
  book: { label: "Livro", Icon: BookOpen },
  pdf: { label: "PDF", Icon: FileText },
  quiz: { label: "Quiz", Icon: ClipboardCheck },
};
const unknownType = { label: "Conteúdo", Icon: FileText };

const lessonType = (lesson: Lesson) => (lesson.type && lessonTypes[lesson.type]) || unknownType;

const nameList = new Intl.ListFormat("pt-BR");

/** Modules of a course on a dashed trail; each one opens to list its lessons. The first starts open. */
export function CourseModules({ course, theme }: { course: Course; theme: TrilhaTheme }) {
  const { modules } = course;
  return (
    <Accordion.Root multiple defaultValue={modules.slice(0, 1).map((module) => module.id)} className="mt-6">
      {modules.map((module, i) => (
        <Accordion.Item key={module.id} value={module.id} className="relative pb-5 last:pb-0">
          {i < modules.length - 1 && (
            <span
              className="absolute top-11 bottom-1 left-[19px] border-l-2 border-dashed opacity-40"
              style={{ borderColor: theme.color }}
              aria-hidden="true"
            />
          )}
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full cursor-pointer items-start gap-4 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mg-purple">
              <span
                className="grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-bold"
                style={{ backgroundColor: theme.tint, color: theme.color }}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 pt-0.5">
                <span className="block text-[12px] font-semibold tracking-[0.1em] text-mg-muted uppercase">
                  Módulo {i + 1}
                </span>
                <span className="mt-0.5 block text-[16px] leading-[1.45] font-semibold text-mg-ink">{module.title}</span>
                <span className="mt-1 block text-[13px] font-normal text-mg-muted">
                  {module.lessons.length} {module.lessons.length === 1 ? "aula" : "aulas"}
                </span>
              </span>
              <ChevronDown
                className="mt-2.5 size-5 shrink-0 text-mg-muted transition-transform duration-300 group-data-[panel-open]:rotate-180"
                aria-hidden="true"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="pt-3 pl-14">
              {course.consultants.length > 1 && module.consultants.length > 0 && (
                <p className="mb-2 text-[13px] text-mg-muted">
                  Com <span className="font-semibold text-mg-ink">{nameList.format(module.consultants)}</span>
                </p>
              )}
              <ul className="divide-y divide-mg-line rounded-[18px] border border-mg-line">
                {module.lessons.map((lesson) => {
                  const { label, Icon } = lessonType(lesson);
                  return (
                    <li key={lesson.id} className="flex items-start gap-3 px-4 py-3 text-[14px] leading-[1.45]">
                      <Icon
                        role="img"
                        aria-label={label}
                        className="mt-px size-[18px] shrink-0"
                        style={{ color: theme.color }}
                      />
                      <span className="min-w-0 flex-1 text-mg-ink">{lesson.title}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
