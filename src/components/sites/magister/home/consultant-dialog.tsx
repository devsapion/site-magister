"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import Image from "next/image";
import type { MouseEvent, RefObject } from "react";
import { usePageScrollLock } from "@/hooks/use-page-scroll-lock";
import { withBasePath } from "@/lib/base-path";
import type { ConsultantCourse, ConsultantProfile } from "@/lib/magister/courses";
import { cn } from "@/lib/utils";
import { courseAnchor } from "../content";
import { getTrilhaVisual } from "./home-content";
import { ArrowIcon, SparkleIcon, TrilhaBadge } from "./ui";

/** Course of the teacher, linking to its card on the track page. */
function CourseLink({
  course,
  onClick,
}: {
  course: ConsultantCourse;
  onClick?: (event: MouseEvent, course: ConsultantCourse) => void;
}) {
  const visual = getTrilhaVisual(course.trilha.slug);
  return (
    <a
      href={withBasePath(`${course.trilha.href}#${courseAnchor(course.id)}`)}
      onClick={(event) => onClick?.(event, course)}
      className="group flex h-full items-center gap-3 rounded-[22px] border border-mg-line bg-white p-3 tablet:gap-4 tablet:pr-4 transition-[border-color,box-shadow] duration-300 hover:border-transparent hover:shadow-[0_20px_40px_-24px_rgba(60,20,140,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mg-purple"
    >
      <span
        className="relative grid aspect-video w-[96px] shrink-0 place-items-center overflow-hidden rounded-[14px] tablet:w-[124px]"
        style={{ backgroundImage: visual.gradient }}
      >
        {course.image ? (
          <Image src={course.image} alt="" fill sizes="124px" className="object-cover" />
        ) : (
          <TrilhaBadge icon={visual.icon} gradient="none" className="grid size-12 place-items-center" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-semibold" style={{ color: visual.color }}>
          Trilha {course.trilha.title}
        </span>
        <span className="mt-0.5 block text-pretty text-[15px] leading-[1.35] font-semibold text-mg-ink">{course.title}</span>
      </span>
      <ArrowIcon className="size-[18px] shrink-0 text-mg-purple transition-transform duration-300 group-hover:translate-x-1" />
    </a>
  );
}

/**
 * Profile of a teacher: photo, the whole biography and the courses they teach. It opens from the
 * home carousel and, on top of the course dialog, from the teachers of a course.
 */
export function ConsultantDialog({
  consultant,
  open,
  onOpenChange,
  onClosed,
  onCourseClick,
  returnFocus,
}: {
  consultant: ConsultantProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called once the closing animation ends. */
  onClosed: () => void;
  /** Lets the page handle the click on a course instead of following its link. */
  onCourseClick?: (event: MouseEvent, course: ConsultantCourse) => void;
  /** Card that opened the dialog; it gets the focus back on close. */
  returnFocus: RefObject<HTMLElement | null>;
}) {
  usePageScrollLock(open);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}
      // Focus is trapped by Base UI; the page scroll lock is ours (see usePageScrollLock).
      modal="trap-focus"
    >
      <Dialog.Portal>
        <Dialog.Backdrop forceRender className="fixed inset-0 z-[100] bg-mg-night/65 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-[100] flex p-3 tablet:p-8">
          {consultant && (
            <Dialog.Popup
              finalFocus={returnFocus}
              className="relative m-auto flex max-h-full w-full max-w-[860px] flex-col overflow-hidden rounded-[30px] bg-white font-lexend text-mg-ink shadow-[0_50px_100px_-40px_rgba(26,11,69,0.75)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[ending-style]:translate-y-4 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-8 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 tablet:rounded-[36px]"
            >
              <Dialog.Close
                aria-label="Fechar"
                className="absolute top-4 right-4 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-white/90 text-mg-ink shadow-[0_8px_20px_-8px_rgba(0,0,0,0.4)] backdrop-blur transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white tablet:top-5 tablet:right-5"
              >
                <X className="size-5" />
              </Dialog.Close>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:rgba(132,67,234,0.35)_transparent] [scrollbar-width:thin]">
                <header className="relative isolate flex flex-col items-start gap-5 overflow-hidden bg-[linear-gradient(135deg,#a05ff9_0%,#7433d9_48%,#44158d_100%)] px-6 pt-8 pb-7 text-white tablet:flex-row tablet:items-center tablet:gap-8 tablet:px-10 tablet:py-10">
                  <span
                    className="absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.22)_1.2px,transparent_1.2px)] bg-[length:22px_22px] [mask-image:linear-gradient(250deg,#000,transparent_70%)]"
                    aria-hidden="true"
                  />
                  {consultant.photo && (
                    <Image
                      src={consultant.photo}
                      alt={`Foto de ${consultant.name}`}
                      width={200}
                      height={200}
                      className="size-[136px] shrink-0 rounded-[30px] bg-mg-lilac object-cover object-[50%_20%] shadow-[0_24px_44px_-20px_rgba(20,5,60,0.8)] ring-4 ring-white/30 tablet:size-[190px] tablet:rounded-[38px]"
                    />
                  )}
                  <div className="min-w-0 tablet:pr-10">
                    <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] text-white/85 uppercase">
                      <SparkleIcon className="size-3.5 text-mg-mint" />
                      Especialista Sapion Magister
                    </p>
                    <Dialog.Title className="mt-2 text-balance text-[28px] leading-[1.12] font-bold tracking-[-0.02em] tablet:text-[40px]">
                      {consultant.name}
                    </Dialog.Title>
                  </div>
                </header>

                <div className="flex flex-col gap-9 px-6 pt-8 pb-9 tablet:px-10 tablet:pb-10">
                  {consultant.biography && (
                    <section aria-labelledby="mg-consultant-bio">
                      <h3 id="mg-consultant-bio" className="text-[20px] font-bold">
                        Biografia
                      </h3>
                      <Dialog.Description className="mt-3 text-pretty text-[16px] leading-[1.75] text-mg-muted">
                        {consultant.biography}
                      </Dialog.Description>
                    </section>
                  )}

                  <section aria-labelledby="mg-consultant-courses">
                    <h3 id="mg-consultant-courses" className="flex flex-wrap items-baseline gap-x-3 text-[20px] font-bold">
                      Cursos na Sapion Magister
                      <span className="text-[14px] font-semibold text-mg-purple">
                        {consultant.courses.length} {consultant.courses.length === 1 ? "curso" : "cursos"}
                      </span>
                    </h3>
                    <ul className={cn("mt-4 grid grid-cols-1 gap-3", consultant.courses.length > 1 && "tablet:grid-cols-2")}>
                      {consultant.courses.map((course) => (
                        <li key={course.id}>
                          <CourseLink course={course} onClick={onCourseClick} />
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </Dialog.Popup>
          )}
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
