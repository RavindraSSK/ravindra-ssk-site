/**
 * The hub's signature drawing, after the SSK logo: straight wires, one bend at the angle
 * of the logo's hexagon, and a ring where a wire arrives. All of it is decorative, and
 * all sizes come from ssk-hub.css (`--u` is one unit of the drawing, `--w` its stroke).
 */

/** How far a wire drops over a bend of the given width. */
const drop = (width: number) => width * 0.577;

/** Browse by section: the wire each section hangs on, by its x. The lower the section, the closer to the trunk. */
const LANES = [56, 44, 32, 20, 8] as const;
const TRUNK = LANES[LANES.length - 1];
/** Height of the part where the trunk splits. */
const SPLIT = 44;

/** A lane is a neutral wire until its section sets `--lane-n` (ssk-hub.css). */
const laneColor = (lane: number) => `var(--lane-${lane}, var(--wire))`;

function Run({ x, stroke }: { x: number; stroke: string }) {
  // One pixel over at the top, so two pieces of a wire always meet.
  return <line y1="-1" y2="100%" stroke={stroke} style={{ transform: `translateX(calc(${x} * var(--u)))` }} />;
}

/** One trace comes in from the top edge and splits into a wire per section. */
export function TraceSplit() {
  const ends = LANES.map((x, lane) => {
    const start = lane * 9;
    return x === TRUNK ? `M${x} 0V${SPLIT}` : `M${TRUNK} ${start}L${x} ${start + drop(x - TRUNK)}V${SPLIT}`;
  });
  return (
    <>
      <svg className="hub-trace hub-trace--run hub-trace--trunk" aria-hidden="true" focusable="false">
        <Run x={TRUNK} stroke="var(--wire)" />
      </svg>
      <svg className="hub-trace hub-trace--split" viewBox={`0 0 104 ${SPLIT}`} aria-hidden="true" focusable="false">
        {ends.map((d) => (
          <path key={d} d={d} stroke="var(--wire)" />
        ))}
        {ends.map((d, lane) => (
          // The lit wire is drawn again from the top, over the ones that share the trunk with it.
          <path key={d} d={`M${TRUNK} 0V${lane * 9}${d}`} stroke={`var(--lane-${lane}, transparent)`} />
        ))}
      </svg>
    </>
  );
}

/** This section's branch and ring, and the wires that run on to the sections below. */
export function TraceBranch({ lane }: { lane: number }) {
  const x = LANES[lane];
  return (
    <>
      <svg className="hub-trace hub-trace--run hub-trace--in" aria-hidden="true" focusable="false">
        <Run x={x} stroke={laneColor(lane)} />
      </svg>
      <svg className="hub-trace hub-trace--run" aria-hidden="true" focusable="false">
        {LANES.map((other, index) => (index > lane ? <Run key={other} x={other} stroke={laneColor(index)} /> : null))}
      </svg>
      <svg className="hub-trace hub-trace--branch" viewBox="0 0 104 36" aria-hidden="true" focusable="false">
        <path d={`M${x} 0V12.2L${x + 24} 26H82`} stroke={laneColor(lane)} />
        <circle cx="92" cy="26" r="10" />
      </svg>
    </>
  );
}

/** Width of a bend in the opening, and where its three wires run: the first turns off first. */
const BEND = 14;
const PLUGS = [32, 20, 8] as const;

/**
 * The hub home's opening: three wires leave the logo tile level with the logo's own three
 * rings, and arrive at the search field and the two rows of topics. On a phone only the
 * middle one is shown, straight down to the search field.
 */
export function LogoTrace() {
  return (
    <div className="hub-plugs hub-needs-js" aria-hidden="true">
      {PLUGS.map((x) => (
        <div key={x} className="hub-plug">
          <svg className="hub-trace hub-plug__stub" focusable="false">
            <line x1="0" x2="100%" />
          </svg>
          <svg className="hub-trace hub-plug__exit" viewBox={`0 0 66 ${drop(BEND)}`} focusable="false">
            {x > BEND ? <path d={`M0 0H${x - BEND}L${x} ${drop(BEND)}`} /> : <path d={`M0 0L${x} ${drop(x)}V${drop(BEND)}`} />}
          </svg>
          <svg className="hub-trace hub-plug__run" focusable="false">
            <Run x={x} stroke="var(--wire)" />
          </svg>
          <svg className="hub-trace hub-plug__end" viewBox={`0 0 66 ${drop(BEND)}`} focusable="false">
            <path d={`M${x} 0L${x + BEND} ${drop(BEND)}H46`} />
            <circle cx="56" cy={drop(BEND)} r="10" />
          </svg>
          <svg className="hub-trace hub-plug__drop" viewBox="0 0 24 24" focusable="false">
            <circle cx="12" cy="12" r="10" />
          </svg>
        </div>
      ))}
    </div>
  );
}
