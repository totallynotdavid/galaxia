import { useEffect, useRef, useState } from "react";
import type { Entry } from "../types.ts";
import { Card } from "./Card.tsx";
import { useColumns } from "./useColumns.ts";
import "./Masonry.css";

const pageSize = 40;

/** Relative height used to balance columns before images load. */
function weight(entry: Entry) {
  return entry.image ? entry.image.height / entry.image.width : 0.5;
}

function distribute(
  entries: Entry[],
  columns: number,
  lead: React.ReactNode | null,
) {
  const lanes: { entry: Entry; order: number }[][] = Array.from(
    { length: columns },
    () => [],
  );
  const heights = Array.from({ length: columns }, () => 0);
  if (lead) heights[columns - 1] += 1.2;
  for (const [order, entry] of entries.entries()) {
    const lane = heights.indexOf(Math.min(...heights));
    lanes[lane].push({ entry, order });
    heights[lane] += weight(entry) + 0.12;
  }
  return lanes;
}

export function Masonry({
  entries,
  lead,
}: {
  entries: Entry[];
  lead?: React.ReactNode;
}) {
  const columns = useColumns();
  const [shown, setShown] = useState(pageSize);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => setShown(pageSize), [entries]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([hit]) => {
        if (hit.isIntersecting) setShown((count) => count + pageSize);
      },
      { rootMargin: "800px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [entries]);

  const lanes = distribute(
    entries.slice(0, shown),
    columns,
    columns > 1 ? lead : null,
  );

  return (
    <>
      <div className="masonry">
        {lanes.map((lane, index) => (
          <div className="lane" key={index}>
            {index === columns - 1 && columns > 1 ? lead : null}
            {lane.map(({ entry, order }) => (
              <Card key={entry.id} entry={entry} order={order} />
            ))}
          </div>
        ))}
      </div>
      {shown < entries.length ? (
        <div ref={sentinel} className="sentinel" />
      ) : null}
    </>
  );
}
