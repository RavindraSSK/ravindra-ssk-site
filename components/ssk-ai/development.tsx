import type { ReactNode } from "react";

/** One development of a monthly review: a number, its name, then a few labelled paragraphs. */
export function Development({ id, number, name, lane, children }: {
  id: string;
  number?: number;
  name: string;
  /** "TRY NOW", "BIG BET": how to treat it, as plain text. */
  lane?: string;
  children: ReactNode;
}) {
  return (
    <section className="hub-dev" id={id} aria-labelledby={`${id}-name`}>
      <header className={number ? "hub-dev__header hub-dev__header--numbered" : "hub-dev__header"}>
        {number ? (
          <p className="hub-story__number" aria-hidden="true">
            {number}
          </p>
        ) : null}
        <h3 id={`${id}-name`}>
          {number ? <span className="sr-only">{number}. </span> : null}
          {name}
        </h3>
        {lane ? <p className="hub-lane">{lane}</p> : null}
      </header>
      {children}
    </section>
  );
}

/** A labelled paragraph. A bold line, not a heading: ten developments would add fifty of them. */
export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="hub-labelled">
      <p className="hub-label">{label}</p>
      <p>{children}</p>
    </div>
  );
}
