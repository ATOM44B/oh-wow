import "./fonts";
import React from "react";
import { Composition, Folder, Still, type CalculateMetadataFunction } from "remotion";
import { episodes } from "./episodes";
import { OhWow } from "./OhWow";
import { episodeSchema, type Episode } from "./schema";
import { Thumbnail } from "./Thumbnail";
import { FPS, HEIGHT, WIDTH, buildTimeline } from "./timing";

// Video length is computed from the episode's text, so edits in the Studio
// automatically lengthen or shorten the video.
const calculateMetadata: CalculateMetadataFunction<Episode> = ({ props }) => ({
  durationInFrames: buildTimeline(props).total,
});

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Episodes">
      {episodes.map((ep) => (
        <Composition
          key={ep.id}
          id={ep.id}
          component={OhWow}
          schema={episodeSchema}
          defaultProps={ep}
          calculateMetadata={calculateMetadata}
          durationInFrames={300}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      ))}
    </Folder>
    <Folder name="Thumbnails">
      {episodes.map((ep) => (
        <Still
          key={ep.id}
          id={`${ep.id}-thumb`}
          component={Thumbnail}
          schema={episodeSchema}
          defaultProps={ep}
          width={WIDTH}
          height={HEIGHT}
        />
      ))}
    </Folder>
  </>
);
