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
