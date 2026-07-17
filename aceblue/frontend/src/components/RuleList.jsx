export default function RuleList({ rules, emptyLabel }) {
  if (!rules.length) {
    return (
      <div className="rounded-lg border border-white/[0.06] bg-white/[0.015] px-6 py-14 text-center">
        <p className="text-sm text-muted">{emptyLabel || 'Aucun règlement dans cet onglet pour le moment.'}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.015]">
      {rules.map((rule, index) => (
        <div key={rule.id} className="flex gap-5 px-6 py-6 transition hover:bg-white/[0.02]">
          <span className="shrink-0 font-mono text-xs font-semibold text-accent-light/70">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white">{rule.title}</h3>
            {rule.content && (
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{rule.content}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
