import "./Pills.css";

export function Pills({
  subs,
  active,
  onSelect,
}: {
  subs: string[];
  active: string | null;
  onSelect: (sub: string | null) => void;
}) {
  if (subs.length === 0) return null;
  return (
    <div className="pills" role="group" aria-label="Filtro">
      {[null, ...subs].map((sub) => (
        <button
          key={sub ?? "all"}
          type="button"
          className="pill"
          aria-pressed={sub === active}
          onClick={() => onSelect(sub)}
        >
          {sub ?? "Todo"}
        </button>
      ))}
    </div>
  );
}
