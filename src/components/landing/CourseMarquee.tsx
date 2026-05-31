import { k12MarqueeCourses } from "../../data/k12Marquee";

function CoursePill({
  title,
  subject,
  level,
  learners,
}: {
  title: string;
  subject: string;
  level: string;
  learners: number;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl glass shrink-0 select-none transition-colors duration-200 hover:border-violet-400/60 dark:hover:border-violet-500/40">
      <div className="purple-blur-dot h-2 w-2 rounded-full bg-violet-500 dark:bg-violet-400" />
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 whitespace-nowrap">
          {title}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
          {subject} · {level} · K-12 · {learners.toLocaleString()} learners
        </span>
      </div>
    </div>
  );
}

function MarqueeRow({ reverse = false }: { reverse?: boolean }) {
  const track = (
    <>
      {k12MarqueeCourses.map((course) => (
        <CoursePill key={course.id} {...course} />
      ))}
    </>
  );

  return (
    <div
      className={`marquee-row flex w-max ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
    >
      <div className="flex gap-4 pr-4">{track}</div>
      <div className="flex gap-4 pr-4" aria-hidden="true">
        {k12MarqueeCourses.map((course) => (
          <CoursePill key={`dup-${course.id}`} {...course} />
        ))}
      </div>
    </div>
  );
}

export function CourseMarquee() {
  return (
    <div className="relative w-full pb-6">
      <p className="section-padding text-center text-xs uppercase tracking-widest text-violet-600 dark:text-violet-400 font-medium mb-6 purple-blur-text">
        K-12 lessons on Studz
      </p>

      <div className="marquee-group space-y-3">
        <div className="marquee-fade overflow-hidden">
          <MarqueeRow />
        </div>
        <div className="marquee-fade overflow-hidden hidden sm:block">
          <MarqueeRow reverse />
        </div>
      </div>
    </div>
  );
}
