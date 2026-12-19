import "./fonts";
import React from "react";
import { Composition, Folder, Still, type CalculateMetadataFunction } from "remotion";
import { episodes } from "./episodes";
import { OhWow } from "./OhWow";
import { OhWow3D } from "./three/OhWow3D";
import { episodeSchema, type Episode } from "./schema";
import { Thumbnail } from "./Thumbnail";
import { PropSheet } from "./doodle/PropSheet";
import { ALL_PROPS } from "./doodle/OhWowDoodle";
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
    <Folder name="Episodes-3D">
      {episodes
        .filter((ep) => ep.scene3d)
        .map((ep) => (
          <Composition
            key={`${ep.id}-3d`}
            id={`${ep.id}-3d`}
            component={OhWow3D}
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
    <Composition
      id="doodle-props"
      component={PropSheet}
      durationInFrames={120}
      fps={FPS}
      width={1080}
      height={Math.ceil(Object.keys(ALL_PROPS).length / 4) * 300}
    />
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
