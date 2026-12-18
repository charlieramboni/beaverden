"use client";

// The family's school-year blueprint: a cover, the year at a glance, and every
// week, day and lesson as a complete teacher's guide with printable pages.
// Used by the parent dashboard and by the admin preview. Older blueprints
// (fewer fields) still render; missing sections are simply left out.

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Lightbulb,
  Printer,
  Sun,
} from "lucide-react";

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const arr = (value: unknown): any[] => (Array.isArray(value) ? value : []);
const str = (value: unknown): string => (typeof value === "string" ? value : value == null ? "" : String(value));

// ---------------------------------------------------------------------------
// Subject colors: each subject keeps one quiet color across the whole program
// ---------------------------------------------------------------------------

const SUBJECT_TONES: Array<[RegExp, string]> = [
  [/math|arithmetic|algebra|geometry|number/i, "#3f5a73"],
  [/language|reading|writing|english|literacy|phonics|spelling|grammar|literature/i, "#a0522d"],
  [/science|biology|chemistry|physics|nature|earth/i, "#4f6b3a"],
  [/history|social|geograph|civics|government|econom/i, "#8a6a45"],
  [/art|music|creativ|drama|craft/i, "#7a4a68"],
  [/life|health|physical|p\.?e\.?\b|wellness|cooking/i, "#2f6b6a"],
];

function toneFor(subject: string) {
  for (const [pattern, color] of SUBJECT_TONES) if (pattern.test(subject)) return color;
  return "#30483b";
}

// ---------------------------------------------------------------------------
// Printing: each printable opens as a clean page in a new tab and prints
// ---------------------------------------------------------------------------

function esc(value: unknown) {
  return str(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const PRINT_CSS = `
  @page { margin: 0.7in; }
  * { box-sizing: border-box; }
  body { font-family: "Plus Jakarta Sans", "Segoe UI", Helvetica, Arial, sans-serif; color: #24352d; font-size: 12.5pt; line-height: 1.5; margin: 0; }
  .brand { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #30483b; padding-bottom: 6px; margin-bottom: 18px; font-size: 9.5pt; color: #8a6a45; }
  .brand strong { color: #30483b; font-size: 10.5pt; letter-spacing: 0.04em; }
  h1 { font-size: 20pt; margin: 0 0 4px; color: #24352d; }
  h2 { font-size: 14.5pt; margin: 22px 0 8px; color: #30483b; border-bottom: 1px solid #e8dcc4; padding-bottom: 4px; }
  h3 { font-size: 12.5pt; margin: 16px 0 6px; color: #30483b; }
  .meta { color: #59655e; font-size: 10.5pt; margin-bottom: 14px; }
  .name { display: flex; gap: 28px; margin: 10px 0 18px; font-size: 11pt; }
  .name span { flex: 1; border-bottom: 1px solid #24352d; padding-bottom: 2px; }
  .instructions { background: #f8f4ec; border-left: 4px solid #8a6a45; padding: 10px 14px; margin: 10px 0 16px; }
  .passage { border: 1px solid #e8dcc4; padding: 14px 16px; margin: 0 0 18px; white-space: pre-wrap; font-size: 12pt; line-height: 1.65; }
  ol.tasks > li { margin: 0 0 6px; padding-left: 4px; break-inside: avoid; }
  .lines { margin: 6px 0 16px; }
  .lines div { border-bottom: 1px solid #c9bfa9; height: 26px; }
  .key { break-before: page; }
  .key ol li { margin-bottom: 4px; }
  .note { font-size: 10pt; color: #59655e; }
  .lesson { break-inside: avoid-page; margin-bottom: 14px; }
  .pill { display: inline-block; font-size: 9pt; border: 1px solid #e8dcc4; border-radius: 999px; padding: 1px 8px; margin-right: 6px; color: #59655e; }
  ul, ol { margin: 4px 0 10px; padding-left: 22px; }
  .day { break-before: page; }
  .day:first-of-type { break-before: auto; }
  blockquote { margin: 6px 0 10px; padding: 8px 12px; background: #f8f4ec; border-left: 3px solid #30483b; white-space: pre-wrap; }
`;

function openPrint(title: string, body: string) {
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.open();
  win.document.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${PRINT_CSS}</style></head><body>${body}<script>window.onload=function(){setTimeout(function(){window.print()},250)}<\/script></body></html>`
  );
  win.document.close();
}

const brandLine = (right: string) => `<div class="brand"><strong>THE BEAVER DEN</strong><span>${esc(right)}</span></div>`;
const list = (items: unknown, ordered = false) => {
  const values = arr(items).filter(Boolean);
  if (!values.length) return "";
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${values.map((item) => `<li>${esc(item)}</li>`).join("")}</${tag}>`;
};
const answerLines = (count: number) => `<div class="lines">${"<div></div>".repeat(count)}</div>`;

function worksheetHtml(printable: any, context: string) {
  const tasks = arr(printable?.questions_or_tasks);
  return `${brandLine(context)}
    <h1>${esc(printable?.title)}</h1>
    <div class="name"><span>Name</span><span>Date</span></div>
    ${printable?.student_instructions ? `<div class="instructions">${esc(printable.student_instructions)}</div>` : ""}
    ${printable?.passage ? `<div class="passage">${esc(printable.passage)}</div>` : ""}
    <ol class="tasks">${tasks.map((task) => `<li>${esc(task)}${answerLines(2)}</li>`).join("")}</ol>
    <div class="key">${brandLine(`${context}, answer key`)}<h1>Answer key</h1><p class="note">For the parent. Keep this page separate from the student copy.</p>${list(printable?.answer_key, true)}</div>`;
}

function quizHtml(title: string, context: string, instructions: string, questions: any[]) {
  return `${brandLine(context)}
    <h1>${esc(title)}</h1>
    <div class="name"><span>Name</span><span>Date</span><span>Score</span></div>
    ${instructions ? `<div class="instructions">${esc(instructions)}</div>` : ""}
    <ol class="tasks">${questions.map((q) => `<li>${esc(q?.question)}${answerLines(2)}</li>`).join("")}</ol>
    <div class="key">${brandLine(`${context}, answer key`)}<h1>Answer key</h1>${list(questions.map((q) => q?.answer), true)}</div>`;
}

function lessonHtml(lesson: any) {
  const examples = arr(lesson?.worked_examples)
    .map((ex) => `<p><strong>${esc(ex?.problem)}</strong></p>${list(ex?.steps, true)}<p>Answer: ${esc(ex?.answer)}</p>`)
    .join("");
  const quick = arr(lesson?.quick_check).map((q) => `${q?.question} (Answer: ${q?.answer})`);
  return `<div class="lesson">
    <h3>${esc(lesson?.subject)}: ${esc(lesson?.title)}</h3>
    <span class="pill">${esc(lesson?.duration_minutes)} min</span><span class="pill">Goal: ${esc(lesson?.objective)}</span>
    ${lesson?.parent_background ? `<p><strong>Background for you.</strong> ${esc(lesson.parent_background)}</p>` : ""}
    ${arr(lesson?.materials).length ? `<p><strong>Gather:</strong> ${esc(arr(lesson.materials).join(", "))}</p>` : ""}
    ${arr(lesson?.parent_prep).length ? `<p><strong>Prepare:</strong></p>${list(lesson.parent_prep)}` : ""}
    <p><strong>What to say and do</strong></p><blockquote>${esc(lesson?.teaching_script)}</blockquote>
    ${list(lesson?.teaching_steps, true)}
    ${examples ? `<p><strong>Worked examples</strong></p>${examples}` : ""}
    ${arr(lesson?.guided_practice).length ? `<p><strong>Practice together</strong></p>${list(lesson.guided_practice, true)}` : ""}
    ${arr(lesson?.independent_assignment).length ? `<p><strong>On their own</strong></p>${list(lesson.independent_assignment, true)}` : ""}
    ${arr(lesson?.independent_answer_key).length ? `<p class="note"><strong>Answers:</strong></p>${list(lesson.independent_answer_key, true)}` : ""}
    ${quick.length ? `<p><strong>Quick check</strong></p>${list(quick, true)}` : ""}
    ${arr(lesson?.common_mistakes).length ? `<p><strong>Watch for</strong></p>${list(lesson.common_mistakes)}` : ""}
    ${arr(lesson?.differentiation?.support).length ? `<p><strong>If it is hard:</strong></p>${list(lesson.differentiation.support)}` : ""}
    ${arr(lesson?.differentiation?.extension).length ? `<p><strong>If it is easy:</strong></p>${list(lesson.differentiation.extension)}` : ""}
  </div>`;
}

function weekPlanHtml(week: any, childName: string) {
  const days = arr(week?.days)
    .map(
      (day) => `<section class="day">${brandLine(`${childName}, week ${week.week_number}`)}
        <h2>${esc(day?.day)}: ${esc(day?.focus)}</h2>
        ${day?.parent_overview ? `<p>${esc(day.parent_overview)}</p>` : ""}
        ${arr(day?.lessons).map(lessonHtml).join("")}
        ${day?.enrichment ? `<h3>Beyond the desk</h3>${list(Object.entries(day.enrichment).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`))}` : ""}
      </section>`
    )
    .join("");
  return `${brandLine(`${childName}, week ${week?.week_number}`)}
    <h1>Week ${esc(week?.week_number)}: ${esc(week?.theme)}</h1>
    <p class="meta">${esc(week?.essential_question)}</p>
    ${week?.overview ? `<p>${esc(week.overview)}</p>` : ""}
    <h2>This week's goals</h2>${list(week?.learning_goals)}
    ${arr(week?.materials_for_week).length ? `<h2>Gather before Monday</h2>${list(week.materials_for_week)}` : ""}
    ${arr(week?.vocabulary).length ? `<h2>Vocabulary</h2>${list(week.vocabulary)}` : ""}
    ${days}`;
}

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------

function SectionTitle({ id, title, note }: { id?: string; title: string; note?: string }) {
  return (
    <div id={id} className="scroll-mt-24">
      <h2 className="font-display text-lg leading-snug text-den-dark sm:text-xl">{title}</h2>
      {note && <p className="mt-2 max-w-2xl text-sm leading-6 text-den-muted">{note}</p>}
    </div>
  );
}

function Bullets({ items, ordered = false, className = "" }: { items: unknown; ordered?: boolean; className?: string }) {
  const values = arr(items).filter(Boolean);
  if (!values.length) return null;
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`${ordered ? "list-decimal" : "list-disc"} space-y-1.5 pl-5 text-sm leading-6 text-den-muted marker:text-den-gold ${className}`}>
      {values.map((item, i) => (
        <li key={i}>{str(item)}</li>
      ))}
    </Tag>
  );
}

function Block({ title, children, tone }: { title: string; children: ReactNode; tone?: string }) {
  return (
    <div>
      <h5 className="mb-2 flex items-center gap-2 text-sm font-bold text-den-forest">
        {tone && <span className="h-2 w-2 rounded-full" style={{ background: tone }} />}
        {title}
      </h5>
      {children}
    </div>
  );
}

function Reveal({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-den-terracotta hover:underline"
      >
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        {open ? `Hide ${label.toLowerCase()}` : label}
      </button>
      {open && <div className="mt-2 rounded-xl bg-den-paper p-4">{children}</div>}
    </div>
  );
}

function PrintButton({ label, onClick, quiet = false }: { label: string; onClick: () => void; quiet?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        quiet
          ? "inline-flex items-center gap-1.5 rounded-lg border border-den-border bg-white px-3 py-1.5 text-xs font-bold text-den-forest hover:border-den-forest"
          : "inline-flex items-center gap-2 rounded-xl bg-den-forest px-4 py-2 text-sm font-bold text-den-cream hover:bg-den-dark"
      }
    >
      <Printer size={quiet ? 13 : 15} />
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// One lesson: a complete teacher's guide, folded until opened
// ---------------------------------------------------------------------------

function LessonPlan({ lesson, context, defaultOpen }: { lesson: any; context: string; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const tone = toneFor(str(lesson?.subject));
  const examples = arr(lesson?.worked_examples);
  const quick = arr(lesson?.quick_check);
  const printable = lesson?.printable;
  const resources = arr(lesson?.resources);

  return (
    <article className="overflow-hidden rounded-2xl border border-den-border bg-white shadow-soft">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start gap-4 p-5 text-left hover:bg-den-paper/60"
      >
        <span className="mt-1 h-10 w-1.5 shrink-0 rounded-full" style={{ background: tone }} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold" style={{ color: tone }}>
            {str(lesson?.subject)}
            <span className="inline-flex items-center gap-1 text-den-muted">
              <Clock size={12} /> {str(lesson?.duration_minutes)} min
            </span>
            {printable && (
              <span className="inline-flex items-center gap-1 text-den-muted">
                <Printer size={12} /> Worksheet
              </span>
            )}
          </span>
          <span className="mt-1 block text-base font-bold text-den-dark">{str(lesson?.title)}</span>
          <span className="mt-1 block text-sm leading-6 text-den-muted">{str(lesson?.objective)}</span>
        </span>
        <ChevronDown size={18} className={`mt-2 shrink-0 text-den-gold transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="space-y-7 border-t border-den-border px-5 pb-6 pt-5 sm:px-7">
          {(lesson?.why_it_matters || lesson?.parent_background) && (
            <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
              {lesson?.why_it_matters && (
                <div>
                  <h5 className="text-sm font-bold text-den-forest">Why it matters</h5>
                  <p className="mt-1.5 text-sm leading-6 text-den-muted">{str(lesson.why_it_matters)}</p>
                </div>
              )}
              {lesson?.parent_background && (
                <div className="rounded-xl bg-den-sand/60 p-4">
                  <h5 className="flex items-center gap-2 text-sm font-bold text-den-forest">
                    <Lightbulb size={15} className="text-den-gold" /> Background for you
                  </h5>
                  <p className="mt-1.5 text-sm leading-6 text-den-dark/85">{str(lesson.parent_background)}</p>
                </div>
              )}
            </div>
          )}

          {(arr(lesson?.materials).length > 0 || arr(lesson?.parent_prep).length > 0) && (
            <div className="grid gap-5 sm:grid-cols-2">
              {arr(lesson?.materials).length > 0 && (
                <Block title="Gather">
                  <Bullets items={lesson.materials} />
                </Block>
              )}
              {arr(lesson?.parent_prep).length > 0 && (
                <Block title="Before you start">
                  <Bullets items={lesson.parent_prep} />
                </Block>
              )}
            </div>
          )}

          <Block title="What to say and do" tone={tone}>
            <blockquote className="whitespace-pre-wrap rounded-xl border-l-4 bg-den-paper p-4 text-[0.95rem] leading-7 text-den-dark" style={{ borderColor: tone }}>
              {str(lesson?.teaching_script)}
            </blockquote>
            <Bullets items={lesson?.teaching_steps} ordered className="mt-4" />
          </Block>

          {examples.length > 0 && (
            <Block title="Worked examples" tone={tone}>
              <div className="grid gap-3 md:grid-cols-2">
                {examples.map((ex, i) => (
                  <div key={i} className="rounded-xl border border-den-border p-4">
                    <p className="text-sm font-semibold text-den-dark">{str(ex?.problem)}</p>
                    <Bullets items={ex?.steps} ordered className="mt-2" />
                    <p className="mt-2 text-sm font-bold text-den-forest">Answer: {str(ex?.answer)}</p>
                  </div>
                ))}
              </div>
            </Block>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {arr(lesson?.guided_practice).length > 0 && (
              <Block title="Practice together">
                <Bullets items={lesson.guided_practice} ordered />
              </Block>
            )}
            {arr(lesson?.independent_assignment).length > 0 && (
              <Block title="On their own">
                <Bullets items={lesson.independent_assignment} ordered />
                {arr(lesson?.independent_answer_key).length > 0 && (
                  <Reveal label="Show answers">
                    <Bullets items={lesson.independent_answer_key} ordered />
                  </Reveal>
                )}
              </Block>
            )}
          </div>

          {printable && (
            <div className="rounded-2xl border border-dashed border-den-gold/60 bg-den-cream/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-den-gold">Printable worksheet</p>
                  <h5 className="mt-0.5 font-bold text-den-dark">{str(printable.title)}</h5>
                  {printable.student_instructions && <p className="mt-1 text-sm text-den-muted">{str(printable.student_instructions)}</p>}
                </div>
                <PrintButton label="Print worksheet" quiet onClick={() => openPrint(str(printable.title), worksheetHtml(printable, context))} />
              </div>
              {printable.passage && (
                <p className="mt-4 whitespace-pre-wrap rounded-xl bg-white p-4 text-sm leading-7 text-den-dark">{str(printable.passage)}</p>
              )}
              <Bullets items={printable.questions_or_tasks} ordered className="mt-4" />
              {arr(printable.answer_key).length > 0 && (
                <Reveal label="Show answer key">
                  <Bullets items={printable.answer_key} ordered />
                </Reveal>
              )}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {quick.length > 0 && (
              <Block title="Quick check">
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-den-muted marker:text-den-gold">
                  {quick.map((q, i) => (
                    <li key={i}>
                      {str(q?.question)}
                      <span className="block text-xs font-semibold text-den-forest">Answer: {str(q?.answer)}</span>
                    </li>
                  ))}
                </ol>
              </Block>
            )}
            {arr(lesson?.assessment).length > 0 && (
              <Block title="How to know they've got it">
                <Bullets items={lesson.assessment} />
              </Block>
            )}
            {arr(lesson?.common_mistakes).length > 0 && (
              <Block title="Watch for">
                <Bullets items={lesson.common_mistakes} />
              </Block>
            )}
          </div>

          {(arr(lesson?.differentiation?.support).length > 0 || arr(lesson?.differentiation?.extension).length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-den-paper p-4">
                <h5 className="text-sm font-bold text-den-forest">If it feels hard</h5>
                <Bullets items={lesson?.differentiation?.support} className="mt-2" />
              </div>
              <div className="rounded-xl bg-den-paper p-4">
                <h5 className="text-sm font-bold text-den-forest">If it feels easy</h5>
                <Bullets items={lesson?.differentiation?.extension} className="mt-2" />
              </div>
            </div>
          )}

          {(arr(lesson?.discussion_questions).length > 0 || lesson?.real_world_connection) && (
            <div className="grid gap-6 sm:grid-cols-2">
              {arr(lesson?.discussion_questions).length > 0 && (
                <Block title="Talk about it">
                  <Bullets items={lesson.discussion_questions} />
                </Block>
              )}
              {lesson?.real_world_connection && (
                <Block title="In real life">
                  <p className="text-sm leading-6 text-den-muted">{str(lesson.real_world_connection)}</p>
                </Block>
              )}
            </div>
          )}

          {resources.length > 0 && (
            <Block title="Reading and resources">
              <ul className="space-y-2 text-sm leading-6 text-den-muted">
                {resources.map((resource, i) => (
                  <li key={i} className="flex gap-2">
                    <BookOpen size={15} className="mt-1 shrink-0 text-den-gold" />
                    <span>
                      {resource?.kind === "library_pdf" && resource?.library_file ? (
                        <a
                          href={`/api/pdf/${str(resource.library_file).split("/").map(encodeURIComponent).join("/")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-den-forest underline"
                        >
                          {str(resource.title)}
                        </a>
                      ) : (
                        <span className="font-semibold text-den-dark">{str(resource?.title)}</span>
                      )}
                      {resource?.description ? `: ${str(resource.description)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// One week: day tabs, lessons, and the week's quiz, project and reading
// ---------------------------------------------------------------------------

function WeekDetail({
  week,
  childName,
  onPrev,
  onNext,
}: {
  week: any;
  childName: string;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const days = arr(week?.days);
  const [dayIndex, setDayIndex] = useState(0);
  const day = days[Math.min(dayIndex, days.length - 1)];
  const context = `${childName}, week ${week?.week_number}`;
  const quiz = week?.weekly_quiz;
  const project = week?.weekly_project;
  const book = week?.current_book;
  const vocab = arr(week?.vocabulary).map((entry) => {
    const [word, ...rest] = str(entry).split(":");
    return { word: word.trim(), meaning: rest.join(":").trim() };
  });

  return (
    <div className="rounded-[28px] border border-den-border bg-white shadow-lift">
      <header className="border-b border-den-border p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-den-gold">Week {str(week?.week_number)}</p>
          <div className="flex items-center gap-2">
            {onPrev && (
              <button type="button" onClick={onPrev} aria-label="Previous week" className="rounded-lg border border-den-border p-2 text-den-forest hover:border-den-forest">
                <ChevronLeft size={16} />
              </button>
            )}
            {onNext && (
              <button type="button" onClick={onNext} aria-label="Next week" className="rounded-lg border border-den-border p-2 text-den-forest hover:border-den-forest">
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
        <h3 className="mt-2 font-display text-xl leading-snug text-den-dark sm:text-2xl">{str(week?.theme)}</h3>
        {week?.essential_question && <p className="mt-3 max-w-3xl text-base leading-7 text-den-forest">{str(week.essential_question)}</p>}
        {week?.overview && <p className="mt-4 max-w-3xl text-sm leading-7 text-den-muted">{str(week.overview)}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <PrintButton label="Print this week's lesson plans" onClick={() => openPrint(`Week ${week?.week_number} plans`, weekPlanHtml(week, childName))} />
          {arr(quiz?.questions).length > 0 && (
            <PrintButton
              label="Print Friday quiz"
              quiet
              onClick={() => openPrint(str(quiz.title), quizHtml(str(quiz.title), context, str(quiz.instructions), arr(quiz.questions)))}
            />
          )}
        </div>
      </header>

      {days.length > 0 && (
        <div className="grid lg:grid-cols-[230px_1fr]">
          <nav
            aria-label="Days of the week"
            className="flex gap-2 overflow-x-auto border-b border-den-border p-4 lg:sticky lg:top-6 lg:flex-col lg:self-start lg:border-b-0 lg:p-5"
          >
            {days.map((d, i) => {
              const minutes = arr(d?.lessons).reduce((sum, l) => sum + (Number(l?.duration_minutes) || 0), 0);
              const active = i === dayIndex;
              return (
                <button
                  key={str(d?.day) || i}
                  type="button"
                  onClick={() => setDayIndex(i)}
                  aria-current={active ? "true" : undefined}
                  className={`min-w-[150px] rounded-xl px-4 py-3 text-left transition-colors lg:min-w-0 ${
                    active ? "bg-den-forest text-den-cream" : "text-den-dark hover:bg-den-paper"
                  }`}
                >
                  <span className="block text-sm font-bold">{str(d?.day)}</span>
                  <span className={`mt-0.5 block text-xs leading-5 ${active ? "text-den-cream/80" : "text-den-muted"}`}>
                    {arr(d?.lessons).length} lessons, about {Math.round(minutes / 5) * 5} min
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-5 p-5 sm:p-7 lg:border-l lg:border-den-border">
            {day && (
              <>
                <div>
                  <h4 className="text-lg font-bold text-den-dark">
                    {str(day.day)}
                    {day.focus ? `: ${str(day.focus)}` : ""}
                  </h4>
                  {day.parent_overview && <p className="mt-2 max-w-3xl text-sm leading-6 text-den-muted">{str(day.parent_overview)}</p>}
                </div>
                <div className="space-y-3">
                  {arr(day.lessons).map((lesson, i) => (
                    <LessonPlan key={`${dayIndex}-${i}`} lesson={lesson} context={`${context}, ${str(day.day)}`} defaultOpen={i === 0} />
                  ))}
                </div>
                {day.enrichment && (
                  <div className="rounded-2xl bg-den-paper p-5">
                    <h5 className="text-sm font-bold text-den-forest">Beyond the desk</h5>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      {Object.entries(day.enrichment).map(([label, value]) => (
                        <div key={label}>
                          <p className="text-xs font-semibold capitalize text-den-gold">{label.replace(/_/g, " ")}</p>
                          <p className="mt-1 text-sm leading-6 text-den-muted">{str(value)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-px border-t border-den-border bg-den-border md:grid-cols-2">
        <div className="space-y-6 bg-white p-6 sm:p-7">
          {arr(week?.learning_goals).length > 0 && (
            <Block title="This week's goals">
              <Bullets items={week.learning_goals} />
            </Block>
          )}
          {vocab.length > 0 && (
            <Block title="Vocabulary">
              <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                {vocab.map((v, i) => (
                  <div key={i}>
                    <dt className="font-semibold text-den-dark">{v.word}</dt>
                    {v.meaning && <dd className="leading-6 text-den-muted">{v.meaning}</dd>}
                  </div>
                ))}
              </dl>
            </Block>
          )}
          {arr(week?.materials_for_week).length > 0 && (
            <Block title="Gather before Monday">
              <Bullets items={week.materials_for_week} />
            </Block>
          )}
        </div>
        <div className="space-y-6 bg-white p-6 sm:p-7">
          {book?.title && (
            <div className="flex gap-4 rounded-2xl bg-den-sand/60 p-5">
              <BookOpen className="mt-0.5 shrink-0 text-den-terracotta" size={22} />
              <div>
                <p className="text-xs font-semibold text-den-gold">Reading this week</p>
                <p className="mt-0.5 font-bold text-den-dark">{str(book.title)}</p>
                <p className="text-sm text-den-muted">by {str(book.author)}</p>
                {book.why_it_fits && <p className="mt-2 text-sm leading-6 text-den-muted">{str(book.why_it_fits)}</p>}
              </div>
            </div>
          )}
          {project?.title && (
            <Block title={`Weekly project: ${str(project.title)}`}>
              <Bullets items={project.instructions} ordered />
              {arr(project.materials).length > 0 && (
                <p className="mt-2 text-sm text-den-muted">
                  <span className="font-semibold text-den-dark">You need:</span> {arr(project.materials).join(", ")}
                </p>
              )}
              {arr(project.success_criteria).length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-den-gold">Done well looks like</p>
                  <Bullets items={project.success_criteria} className="mt-1" />
                </div>
              )}
            </Block>
          )}
          {arr(quiz?.questions).length > 0 && (
            <Block title={`${str(quiz.title) || "Friday quiz"} (${arr(quiz.questions).length} questions)`}>
              {quiz.instructions && <p className="text-sm leading-6 text-den-muted">{str(quiz.instructions)}</p>}
              <Reveal label="Show questions and answers">
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-den-muted marker:text-den-gold">
                  {arr(quiz.questions).map((q, i) => (
                    <li key={i}>
                      {str(q?.question)}
                      <span className="block text-xs font-semibold text-den-forest">Answer: {str(q?.answer)}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </Block>
          )}
          {(arr(week?.parent_check_in).length > 0 || arr(week?.progress_evidence).length > 0) && (
            <div className="grid gap-5 sm:grid-cols-2">
              {arr(week?.parent_check_in).length > 0 && (
                <Block title="Friday check-in for you">
                  <Bullets items={week.parent_check_in} />
                </Block>
              )}
              {arr(week?.progress_evidence).length > 0 && (
                <Block title="Keep for the portfolio">
                  <Bullets items={week.progress_evidence} />
                </Block>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The whole blueprint
// ---------------------------------------------------------------------------

export default function BlueprintView({
  data,
  showSummary = true,
  curriculumOnly = false,
}: {
  data: any;
  showSummary?: boolean;
  // Hide the overview sections (recommendations, rhythm, tips) and show the
  // cover, the year map, every week, the tests, and the summer track.
  curriculumOnly?: boolean;
}) {
  const weeks: any[] = useMemo(() => arr(data?.weeks).slice().sort((a, b) => Number(a?.week_number) - Number(b?.week_number)), [data]);
  const [selected, setSelected] = useState<number | null>(null);
  const weekRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    let lessons = 0;
    let worksheets = 0;
    let practice = 0;
    for (const week of weeks) {
      practice += arr(week?.weekly_quiz?.questions).length;
      for (const day of arr(week?.days)) {
        for (const lesson of arr(day?.lessons)) {
          lessons += 1;
          if (lesson?.printable) worksheets += 1;
          practice +=
            arr(lesson?.guided_practice).length +
            arr(lesson?.independent_assignment).length +
            arr(lesson?.quick_check).length +
            arr(lesson?.printable?.questions_or_tasks).length;
        }
      }
    }
    const tests = arr(data?.quarter_assessments);
    for (const test of tests) for (const section of arr(test?.sections)) practice += arr(section?.questions).length;
    const quizzes = weeks.filter((w) => arr(w?.weekly_quiz?.questions).length > 0).length;
    return { lessons, worksheets, practice, quizzes, tests: tests.length };
  }, [weeks, data]);

  const books = useMemo(() => {
    const map = new Map<string, { title: string; author: string; why: string; weeks: number[] }>();
    for (const week of weeks) {
      const add = (title: string, author: string, why: string) => {
        const key = title.toLowerCase();
        const entry = map.get(key) || { title, author, why, weeks: [] };
        if (!entry.weeks.includes(week.week_number)) entry.weeks.push(week.week_number);
        map.set(key, entry);
      };
      if (week?.current_book?.title) add(str(week.current_book.title), str(week.current_book.author), str(week.current_book.why_it_fits));
    }
    return [...map.values()];
  }, [weeks]);

  if (!data) return null;

  const showOverview = !curriculumOnly;
  const childName = str(data?.child?.name).split(" ")[0] || "Your child";
  const gradeLine = str(data?.child?.age_or_grade).split(".")[0];
  const planMap = arr(data?.plan_map);
  const totalWeeks = Number(data?.duration_weeks) || planMap.length || weeks.length;
  const milestones = arr(data?.quarter_milestones);
  const tests = arr(data?.quarter_assessments);
  const summer = arr(data?.summer_track);
  const recs = arr(data?.curriculum_recommendations);
  const tips = arr(data?.bria_pro_tips);
  const rhythm: Record<string, string[]> = data?.weekly_rhythm && typeof data.weekly_rhythm === "object" ? data.weekly_rhythm : {};
  const rhythmDays = Object.keys(rhythm).sort((a, b) => DAY_ORDER.indexOf(a.toLowerCase()) - DAY_ORDER.indexOf(b.toLowerCase()));
  const legacySubjects = arr(data?.subjects);

  // The year map: the plan for every week, marked when its full content exists.
  const mapWeeks = (planMap.length ? planMap : weeks).map((entry) => {
    const n = Number(entry?.week_number);
    const written = weeks.find((w) => Number(w?.week_number) === n);
    const subjects = written
      ? [...new Set(arr(written.days).flatMap((d) => arr(d?.lessons).map((l) => str(l?.subject))))]
      : Object.keys(entry?.subject_focus || {});
    return { n, theme: str(written?.theme || entry?.theme), review: Boolean(entry?.is_review_week), written: Boolean(written), subjects };
  });
  const groupSize = data?.package === "annual" ? 9 : totalWeeks >= 18 ? 6 : Math.max(1, Math.ceil(totalWeeks / 3));
  const groups: Array<{ label: string; weeks: typeof mapWeeks; milestone?: any; test?: any }> = [];
  for (let i = 0; i < mapWeeks.length; i += groupSize) {
    const index = groups.length;
    const slice = mapWeeks.slice(i, i + groupSize);
    const last = slice[slice.length - 1]?.n;
    groups.push({
      label: `${data?.package === "annual" ? "Quarter" : "Term"} ${index + 1}`,
      weeks: slice,
      milestone: milestones[index],
      test: tests.find((t) => Number(t?.after_week) === last),
    });
  }

  const selectedWeek = selected === null ? null : weeks.find((w) => Number(w?.week_number) === selected);
  const selectedIndex = selectedWeek ? weeks.indexOf(selectedWeek) : -1;
  const openWeek = (n: number) => {
    setSelected(n);
    requestAnimationFrame(() => weekRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const inventory: Array<[number, string]> = [
    [weeks.length || totalWeeks, "school weeks"],
    [(weeks.length || totalWeeks) * 5, "teaching days"],
    [stats.lessons, "complete lesson plans"],
    [stats.worksheets, "printable worksheets"],
    [stats.practice, "practice questions with answers"],
    [stats.quizzes + stats.tests, "quizzes and tests"],
    [books.length, "books chosen for them"],
  ];

  return (
    <div className="space-y-14">
      {/* Cover */}
      <section className="relative overflow-hidden rounded-[28px] bg-den-dark text-den-cream shadow-lift">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fdf5e6 1px, transparent 1px), linear-gradient(to bottom, #fdf5e6 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="relative p-7 sm:p-10 lg:p-12">
          <p className="text-sm font-semibold text-den-gold" style={{ color: "#d9b98c" }}>
            Custom school-year blueprint
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-2xl leading-tight sm:text-3xl lg:text-4xl">
            {childName}&apos;s {totalWeeks}-week program
          </h1>
          {gradeLine && <p className="mt-3 text-sm text-den-cream/70">{gradeLine}</p>}
          {showSummary && data?.summary && <p className="mt-6 max-w-3xl text-base leading-8 text-den-cream/90">{str(data.summary)}</p>}

          {stats.lessons > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-den-cream/15 sm:grid-cols-4 lg:grid-cols-7">
              {inventory
                .filter(([value]) => value > 0)
                .map(([value, label]) => (
                  <div key={label} className="bg-den-dark/90 p-4">
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-2xl text-den-cream">{value.toLocaleString()}</dd>
                    <p className="mt-1 text-xs leading-5 text-den-cream/70">{label}</p>
                  </div>
                ))}
            </dl>
          )}

          <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" aria-label="Blueprint sections">
            <a href="#year" className="text-den-cream underline-offset-4 hover:underline">The year at a glance</a>
            {showOverview && (recs.length > 0 || arr(data?.how_to_use).length > 0) && (
              <a href="#start" className="text-den-cream underline-offset-4 hover:underline">Getting started</a>
            )}
            {tests.length > 0 && <a href="#tests" className="text-den-cream underline-offset-4 hover:underline">Quarter tests</a>}
            {books.length > 0 && <a href="#reading" className="text-den-cream underline-offset-4 hover:underline">Reading list</a>}
            {arr(data?.supply_list).length > 0 && <a href="#supplies" className="text-den-cream underline-offset-4 hover:underline">Supply list</a>}
            {summer.length > 0 && <a href="#summer" className="text-den-cream underline-offset-4 hover:underline">Summer</a>}
          </nav>
        </div>
      </section>

      {/* Getting started */}
      {showOverview && (arr(data?.how_to_use).length > 0 || recs.length > 0) && (
        <section className="space-y-8">
          <SectionTitle id="start" title="Getting started" note={`Everything ${childName} needs for the year is written into this blueprint. Here is how to run it.`} />
          {arr(data?.how_to_use).length > 0 && (
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {arr(data.how_to_use).map((step, i) => (
                <li key={i} className="flex gap-4 rounded-2xl border border-den-border bg-white p-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-den-forest font-display text-xs text-den-cream">{i + 1}</span>
                  <span className="text-sm leading-6 text-den-dark">{str(step)}</span>
                </li>
              ))}
            </ol>
          )}

          {recs.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-den-border bg-white">
              <h3 className="border-b border-den-border px-6 py-4 text-sm font-bold text-den-forest">{childName}&apos;s programs by subject</h3>
              <ul className="divide-y divide-den-border">
                {recs.map((item, i) => (
                  <li key={i} className="grid gap-2 px-6 py-5 md:grid-cols-[220px_1fr]">
                    <div className="flex items-start gap-3">
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: toneFor(str(item?.subject)) }} />
                      <div>
                        <p className="font-bold text-den-dark">{str(item?.subject)}</p>
                        {item?.style && <p className="text-xs text-den-gold">{str(item.style)}</p>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-den-forest">{str(item?.recommended_program || item?.recommendation)}</p>
                      <p className="mt-1 text-sm leading-6 text-den-muted">{str(item?.reasoning || item?.rationale)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {rhythmDays.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-den-forest">A typical week</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {rhythmDays.map((day) => (
                  <div key={day} className="rounded-2xl bg-den-paper p-4">
                    <p className="text-sm font-bold text-den-dark">{day}</p>
                    <ul className="mt-2 space-y-1.5 text-sm leading-6 text-den-muted">
                      {arr(rhythm[day]).map((task, i) => (
                        <li key={i}>{str(task)}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tips.length > 0 || arr(data?.parent_guidance).length > 0) && (
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              {tips.length > 0 && (
                <div className="rounded-2xl bg-den-sand/70 p-6">
                  <h3 className="text-sm font-bold text-den-forest">Bria&apos;s notes for your family</h3>
                  <ul className="mt-4 space-y-4">
                    {tips.map((tip, i) => (
                      <li key={i} className="border-l-2 border-den-terracotta pl-4 text-sm leading-6 text-den-dark">
                        {str(tip)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {arr(data?.parent_guidance).length > 0 && (
                <div className="rounded-2xl border border-den-border bg-white p-6">
                  <h3 className="text-sm font-bold text-den-forest">Teaching {childName} well</h3>
                  <Bullets items={data.parent_guidance} className="mt-3" />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* The year at a glance */}
      {mapWeeks.length > 0 && (
        <section className="space-y-8">
          <SectionTitle
            id="year"
            title="The year at a glance"
            note="Each square is one week. Open any week to see every day, every lesson, and every printable."
          />
          {groups.map((group) => (
            <div key={group.label} className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                <h3 className="font-bold text-den-dark">
                  {group.label}
                  <span className="ml-2 text-sm font-normal text-den-muted">
                    weeks {group.weeks[0]?.n} to {group.weeks[group.weeks.length - 1]?.n}
                  </span>
                </h3>
                {group.milestone?.milestone && (
                  <p className="max-w-xl text-sm leading-6 text-den-muted">
                    <span className="font-semibold text-den-forest">By the end: </span>
                    {str(group.milestone.milestone)}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
                {group.weeks.map((w) => {
                  const active = selected === w.n;
                  return (
                    <button
                      key={w.n}
                      type="button"
                      disabled={!w.written}
                      onClick={() => openWeek(w.n)}
                      aria-pressed={active}
                      className={`group flex min-h-[124px] flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? "border-den-forest bg-den-forest text-den-cream"
                          : w.written
                          ? "border-den-border bg-white hover:border-den-forest"
                          : "cursor-not-allowed border-dashed border-den-border bg-den-paper/60 text-den-muted"
                      }`}
                    >
                      <span>
                        <span className={`flex items-center justify-between text-xs font-semibold ${active ? "text-den-cream/80" : "text-den-gold"}`}>
                          Week {w.n}
                          {w.review && <ClipboardCheck size={13} aria-label="Review week" />}
                        </span>
                        <span className={`mt-1 line-clamp-3 block text-[0.8rem] font-semibold leading-5 ${active ? "text-den-cream" : "text-den-dark"}`}>
                          {w.theme}
                        </span>
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1">
                        {w.written ? (
                          w.subjects.slice(0, 7).map((s) => (
                            <span key={s} title={s} className="h-1.5 w-4 rounded-full" style={{ background: toneFor(s), opacity: active ? 0.9 : 0.75 }} />
                          ))
                        ) : (
                          <span className="text-[0.7rem]">Being written</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {group.test && (
                <p className="text-xs text-den-muted">
                  <ClipboardCheck size={12} className="mr-1 inline text-den-gold" />
                  Ends with the {str(group.test.label)} test.{" "}
                  <a href="#tests" className="font-semibold text-den-forest underline-offset-2 hover:underline">
                    See the test
                  </a>
                </p>
              )}
            </div>
          ))}

          <div ref={weekRef} className="scroll-mt-24">
            {selectedWeek ? (
              <WeekDetail
                key={selectedWeek.week_number}
                week={selectedWeek}
                childName={childName}
                onPrev={selectedIndex > 0 ? () => openWeek(weeks[selectedIndex - 1].week_number) : undefined}
                onNext={selectedIndex < weeks.length - 1 ? () => openWeek(weeks[selectedIndex + 1].week_number) : undefined}
              />
            ) : (
              weeks.length > 0 && (
                <button
                  type="button"
                  onClick={() => openWeek(weeks[0].week_number)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-den-gold/60 bg-white p-6 text-sm font-bold text-den-forest hover:border-den-forest"
                >
                  <CalendarDays size={18} /> Open week 1 to start
                </button>
              )
            )}
          </div>
        </section>
      )}

      {/* Quarter tests */}
      {tests.length > 0 && (
        <section className="space-y-5">
          <SectionTitle id="tests" title="Quarter tests" note="A cumulative test closes each part of the year, with a full answer key and a guide to what the score means." />
          <div className="grid gap-4 md:grid-cols-2">
            {tests.map((test, i) => {
              const questions = arr(test?.sections).flatMap((s) => arr(s?.questions));
              return (
                <div key={i} className="rounded-2xl border border-den-border bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-den-dark">{str(test?.label)} test</h3>
                      <p className="text-sm text-den-muted">
                        Weeks {str(test?.weeks_covered)}, {questions.length} questions in {arr(test?.sections).length} subjects
                      </p>
                    </div>
                    <PrintButton
                      label="Print test"
                      quiet
                      onClick={() =>
                        openPrint(
                          `${str(test?.label)} test`,
                          quizHtml(
                            `${str(test?.label)} test`,
                            `${childName}, weeks ${str(test?.weeks_covered)}`,
                            str(test?.instructions),
                            questions
                          ) + (arr(test?.scoring_guide).length ? `<h2>Scoring guide</h2>${list(test.scoring_guide)}` : "")
                        )
                      }
                    />
                  </div>
                  {test?.instructions && <p className="mt-3 text-sm leading-6 text-den-muted">{str(test.instructions)}</p>}
                  <Reveal label="Show questions, answers and scoring">
                    <div className="space-y-5">
                      {arr(test?.sections).map((section, s) => (
                        <div key={s}>
                          <p className="text-sm font-bold" style={{ color: toneFor(str(section?.subject)) }}>
                            {str(section?.subject)}
                          </p>
                          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-den-muted marker:text-den-gold">
                            {arr(section?.questions).map((q, k) => (
                              <li key={k}>
                                {str(q?.question)}
                                <span className="block text-xs font-semibold text-den-forest">Answer: {str(q?.answer)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      ))}
                      {arr(test?.scoring_guide).length > 0 && (
                        <Block title="Scoring guide">
                          <Bullets items={test.scoring_guide} />
                        </Block>
                      )}
                      {arr(test?.next_steps).length > 0 && (
                        <Block title="What to do next">
                          <Bullets items={test.next_steps} />
                        </Block>
                      )}
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Reading list */}
      {books.length > 0 && (
        <section className="space-y-5">
          <SectionTitle id="reading" title={`${childName}'s reading list`} note="Chosen around their interests and reading level. Borrow them or buy them; every lesson also includes its own reading." />
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book, i) => (
              <li key={i} className="flex gap-4 rounded-2xl border border-den-border bg-white p-5">
                <span className="flex h-14 w-10 shrink-0 items-end rounded-r-md rounded-l-sm bg-den-terracotta/90 p-1 shadow-soft" aria-hidden>
                  <span className="h-full w-0.5 bg-den-cream/40" />
                </span>
                <div>
                  <p className="font-bold leading-6 text-den-dark">{book.title}</p>
                  <p className="text-sm text-den-muted">by {book.author}</p>
                  <p className="mt-1 text-xs font-semibold text-den-gold">
                    Week{book.weeks.length > 1 ? "s" : ""} {book.weeks.join(", ")}
                  </p>
                  {book.why && <p className="mt-2 text-sm leading-6 text-den-muted">{book.why}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Supply list */}
      {arr(data?.supply_list).length > 0 && (
        <section className="space-y-5">
          <SectionTitle id="supplies" title="Supply list for the year" note="Everyday, affordable items. Gather them once and you are set." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {arr(data.supply_list).map((group, i) => (
              <div key={i} className="rounded-2xl bg-den-paper p-5">
                <h3 className="text-sm font-bold text-den-forest">{str(group?.category)}</h3>
                <Bullets items={group?.items} className="mt-2" />
              </div>
            ))}
          </div>
          <PrintButton
            label="Print supply list"
            quiet
            onClick={() =>
              openPrint(
                "Supply list",
                `${brandLine(`${childName}, supply list`)}<h1>Supply list for the year</h1>${arr(data.supply_list)
                  .map((g) => `<h2>${esc(g?.category)}</h2>${list(g?.items)}`)
                  .join("")}`
              )
            }
          />
        </section>
      )}

      {/* Summer */}
      {summer.length > 0 && (
        <section className="space-y-5">
          <SectionTitle id="summer" title="Summer brain-boosters" note="Light, optional activities that keep skills fresh over the summer. Nothing here is homework." />
          {arr(data?.summer_guidance).length > 0 && (
            <div className="flex gap-3 rounded-2xl bg-den-sand/60 p-5">
              <Sun size={20} className="mt-0.5 shrink-0 text-den-terracotta" />
              <Bullets items={data.summer_guidance} />
            </div>
          )}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {summer.map((week, i) => (
              <div key={i} className="rounded-2xl border border-den-border bg-white p-5">
                <p className="text-xs font-semibold text-den-gold">Summer week {str(week?.week_number)}</p>
                <h3 className="mt-0.5 font-bold text-den-dark">{str(week?.theme)}</h3>
                {week?.parent_note && <p className="mt-2 text-sm leading-6 text-den-muted">{str(week.parent_note)}</p>}
                <Reveal label={`Show ${arr(week?.activities).length} activities`}>
                  <div className="space-y-4">
                    {arr(week?.activities).map((activity, k) => (
                      <div key={k}>
                        <p className="text-sm font-bold text-den-dark">
                          {str(activity?.title)}
                          <span className="ml-2 text-xs font-normal text-den-muted">{str(activity?.duration_minutes)} min</span>
                        </p>
                        {arr(activity?.materials).length > 0 && (
                          <p className="text-xs text-den-muted">You need: {arr(activity.materials).join(", ")}</p>
                        )}
                        <Bullets items={activity?.instructions} ordered className="mt-1" />
                        {activity?.skill_refreshed && <p className="mt-1 text-xs text-den-gold">Keeps fresh: {str(activity.skill_refreshed)}</p>}
                      </div>
                    ))}
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Optional outings */}
      {showOverview && arr(data?.local_learning).length > 0 && (
        <section className="space-y-4">
          <SectionTitle title="Optional outings" note="Nice extras if you have the time. Nothing in the program depends on them." />
          <ul className="grid gap-3 sm:grid-cols-2">
            {arr(data.local_learning).map((item, i) => (
              <li key={i} className="rounded-2xl bg-den-paper p-5 text-sm leading-6">
                <p className="font-bold text-den-dark">{str(item?.activity)}</p>
                {item?.location_type && <p className="text-xs text-den-gold">{str(item.location_type)}</p>}
                {item?.why_it_fits && <p className="mt-1 text-den-muted">{str(item.why_it_fits)}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Older blueprints */}
      {legacySubjects.length > 0 && (
        <section className="space-y-4">
          <SectionTitle title="Core subject pacing" />
          <div className="grid gap-3 sm:grid-cols-2">
            {legacySubjects.map((subj, idx) => (
              <div key={idx} className="rounded-2xl border border-den-border bg-den-paper p-4 text-sm leading-6 text-den-dark">
                {str(subj)}
              </div>
            ))}
          </div>
          {data?.strengths_focus && <p className="text-sm leading-6 text-den-muted">{str(data.strengths_focus)}</p>}
        </section>
      )}
    </div>
  );
}
