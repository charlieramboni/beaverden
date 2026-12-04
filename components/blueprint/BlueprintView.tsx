// Shared blueprint display used by the parent view and the admin preview.
// No hooks, so it works in both server and client components.

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export default function BlueprintView({
  data,
  showSummary = true,
}: {
  data: any;
  showSummary?: boolean;
}) {
  if (!data) return null;

  const recs: any[] = Array.isArray(data.curriculum_recommendations)
    ? data.curriculum_recommendations
    : [];

  const rhythm: Record<string, string[]> =
    data.weekly_rhythm && typeof data.weekly_rhythm === "object" ? data.weekly_rhythm : {};
  const rhythmDays = Object.keys(rhythm).sort(
    (a, b) => DAY_ORDER.indexOf(a.toLowerCase()) - DAY_ORDER.indexOf(b.toLowerCase())
  );

  const tips: string[] = Array.isArray(data.bria_pro_tips) ? data.bria_pro_tips : [];
  const weeks: any[] = Array.isArray(data.weeks) ? data.weeks : [];

  // Older blueprints used a different shape; keep them readable.
  const legacySubjects: string[] = Array.isArray(data.subjects) ? data.subjects : [];

  return (
    <div className="space-y-8">
      {showSummary && data.summary && (
        <div>
          <h2 className="text-lg font-bold text-den-forest">Executive Summary</h2>
          <p className="mt-2 text-sm leading-7 text-den-muted">{data.summary}</p>
        </div>
      )}

      {recs.length > 0 && (
        <div className="border-t border-den-border pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Curriculum Recommendations
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {recs.map((item, idx) => (
              <div key={idx} className="rounded-2xl border border-den-border bg-den-paper p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-den-gold">
                  {item.subject}
                </p>
                <p className="mt-1 text-sm font-semibold text-den-forest">
                  {item.recommended_program}
                </p>
                {item.style && <p className="mt-0.5 text-xs text-den-gold">{item.style}</p>}
                <p className="mt-3 text-sm leading-6 text-den-muted">{item.reasoning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {rhythmDays.length > 0 && (
        <div className="border-t border-den-border pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Weekly Rhythm
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {rhythmDays.map((day) => (
              <div key={day} className="rounded-2xl border border-den-border bg-den-paper p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-den-forest">{day}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-den-muted">
                  {(Array.isArray(rhythm[day]) ? rhythm[day] : []).map((task, i) => (
                    <li key={i}>• {task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {tips.length > 0 && (
        <div className="border-t border-den-border pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Bria&apos;s Pro-Tips
          </h3>
          <ul className="mt-4 space-y-3">
            {tips.map((tip, i) => (
              <li
                key={i}
                className="rounded-xl border-l-4 border-den-gold bg-den-sand/70 p-4 text-sm leading-6 text-den-forest"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {weeks.length > 0 && (
        <div className="border-t border-den-border pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            {data.duration_weeks || weeks.length}-Week Curriculum
          </h3>
          <p className="mt-2 text-sm leading-6 text-den-muted">
            Complete teaching plans, assignments, materials, and weekly enrichment.
          </p>
          <div className="mt-5 space-y-4">
            {weeks.map((week) => (
              <details key={week.week_number} className="rounded-2xl border border-den-border bg-den-paper p-5">
                <summary className="cursor-pointer font-semibold text-den-forest">
                  Week {week.week_number}: {week.theme}
                </summary>
                <p className="mt-3 text-sm leading-6 text-den-muted">{week.essential_question}</p>
                {Array.isArray(week.learning_goals) && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-den-muted">
                    {week.learning_goals.map((goal: string, i: number) => <li key={i}>{goal}</li>)}
                  </ul>
                )}
                <div className="mt-5 space-y-4">
                  {(week.days || []).map((day: any) => (
                    <section key={day.day} className="rounded-xl border border-den-border bg-white p-4">
                      <h4 className="font-bold text-den-forest">{day.day}: {day.focus}</h4>
                      {(day.lessons || []).map((lesson: any, i: number) => (
                        <article key={i} className="mt-4 border-t border-den-border pt-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-den-gold">{lesson.subject} · {lesson.duration_minutes} min</p>
                          <h5 className="mt-1 font-semibold text-den-forest">{lesson.title}</h5>
                          <p className="mt-2 text-sm text-den-muted"><strong>Goal:</strong> {lesson.objective}</p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-den-muted"><strong>Parent teaching guide:</strong> {lesson.teaching_script}</p>
                          {[
                            ["Materials", lesson.materials],
                            ["Prepare", lesson.parent_prep],
                            ["Teaching steps", lesson.teaching_steps],
                            ["Guided practice", lesson.guided_practice],
                            ["Independent assignment", lesson.independent_assignment],
                            ["Check understanding", lesson.assessment],
                            ["Support", lesson.differentiation?.support],
                            ["Extension", lesson.differentiation?.extension],
                          ].map(([label, items]: any) => Array.isArray(items) && items.length > 0 && (
                            <div key={label} className="mt-3">
                              <p className="text-xs font-bold text-den-forest">{label}</p>
                              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-den-muted">
                                {items.map((item: string, index: number) => <li key={index}>{item}</li>)}
                              </ul>
                            </div>
                          ))}
                          {lesson.printable && (
                            <div className="mt-4 rounded-xl bg-den-paper p-4">
                              <p className="font-semibold text-den-forest">{lesson.printable.title}</p>
                              <p className="mt-1 text-sm text-den-muted">{lesson.printable.student_instructions}</p>
                              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-den-muted">
                                {(lesson.printable.questions_or_tasks || []).map((task: string, index: number) => <li key={index}>{task}</li>)}
                              </ol>
                              {Array.isArray(lesson.printable.answer_key) && lesson.printable.answer_key.length > 0 && (
                                <details className="mt-3">
                                  <summary className="cursor-pointer text-xs font-bold text-den-gold">Answer key</summary>
                                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-den-muted">
                                    {lesson.printable.answer_key.map((answer: string, index: number) => <li key={index}>{answer}</li>)}
                                  </ol>
                                </details>
                              )}
                            </div>
                          )}
                        </article>
                      ))}
                      {day.enrichment && (
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          {Object.entries(day.enrichment).map(([label, value]) => (
                            <div key={label} className="rounded-lg bg-den-paper p-3 text-sm text-den-muted">
                              <p className="font-semibold capitalize text-den-forest">{label.replaceAll("_", " ")}</p>
                              {String(value)}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
                {week.weekly_project && (
                  <div className="mt-4 rounded-xl border border-den-border bg-white p-4">
                    <p className="font-semibold text-den-forest">Weekly project: {week.weekly_project.title}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-den-muted">
                      {(week.weekly_project.instructions || []).map((item: string, i: number) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}
              </details>
            ))}
          </div>
        </div>
      )}

      {legacySubjects.length > 0 && (
        <div className="border-t border-den-border pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-den-gold">
            Core Subject Pacing
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {legacySubjects.map((subj, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-den-border bg-den-paper p-4 text-sm leading-6 text-den-dark"
              >
                {subj}
              </div>
            ))}
          </div>
          {data.strengths_focus && (
            <p className="mt-4 text-sm leading-6 text-den-muted">{data.strengths_focus}</p>
          )}
        </div>
      )}
    </div>
  );
}
