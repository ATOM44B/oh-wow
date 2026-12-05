// A gallery of every doodle prop (Studio: "Doodle props"), handy for picking names.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ALL_PROPS } from "./OhWowDoodle";
import { BoilFilter, HAND_FONT } from "./ink";

export const PropSheet: React.FC = () => {
  const names = Object.keys(ALL_PROPS) as (keyof typeof ALL_PROPS)[];
  return (
    <AbsoluteFill style={{ background: "#fff", display: "grid", gridTemplateColumns: "repeat(4, 270px)", gridAutoRows: "300px" }}>
      {names.map((n) => {
        const Prop = ALL_PROPS[n];
        return (
          <div key={n} style={{ borderRight: "1px solid #eee", borderBottom: "1px solid #eee", position: "relative" }}>
            <svg width={250} height={250} viewBox="-40 0 600 600" style={{ position: "absolute", left: 10, top: 10, overflow: "visible" }}>
              <BoilFilter id={`ps-${n}`} />
              <g filter={`url(#ps-${n})`}>
                <Prop at={0} />
              </g>
            </svg>
            <div style={{ position: "absolute", bottom: 8, width: "100%", textAlign: "center", fontFamily: HAND_FONT, fontWeight: 700, fontSize: 22 }}>{n}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
