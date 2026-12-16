import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import layout from "../data/w0p1_layout.json";
import episode from "../data/w0p1_chapters.json";
import { FPS, type Seg } from "../video/kit";
import { S1 } from "../video/S1";
import { S2 } from "../video/S2";
import { S3 } from "../video/S3";
import { S4 } from "../video/S4";

const L = layout as unknown as Record<string, Seg>;
const COMPS: Record<string, React.FC<{ seg: Seg }>> = { s1: S1, s2: S2, s3: S3, s4: S4 };

/** Week 0 Part 1 as one continuous video: the four lessons, back to back, on the same clock as the audio episode. */
const Episode: React.FC = () => (
  <AbsoluteFill style={{ background: "#f6f1e7" }}>
    {episode.chapters.map((c) => {
      const Comp = COMPS[c.id];
      return (
        <Sequence key={c.id} from={Math.round(c.start * FPS)} durationInFrames={Math.round(L[c.id].total * FPS)}>
          <Comp seg={L[c.id]} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const RenderRoot: React.FC = () => (
  <Composition id="W0P1" component={Episode} durationInFrames={Math.ceil(episode.total * FPS)} fps={FPS} width={1920} height={1080} />
);
