import React from "react";
import { Composition, Still } from "remotion";
import { RigSheet } from "./compositions/RigSheet";
import { RigTest } from "./compositions/RigTest";
import { Video08, V08_FRAMES } from "./videos/v08/Video08";
import { Video10, V10_FRAMES } from "./videos/v10/Video10";
import { SupportSheet } from "./compositions/SupportSheet";
import { BgHarbour, Ship, Photo } from "./backgrounds/Harbour";
import { BgBedroom, BgCaveAscent, BgCaveInterior, BgCaveLedge, BgCaveWall, BgHillside } from "./backgrounds/Backgrounds";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="RigSheet" component={RigSheet} width={3000} height={2900} />
    <Still id="SupportSheet" component={SupportSheet} width={3000} height={3100} />
    <Still id="bg-cave-wall" component={() => <BgCaveWall frame={10} />} width={1080} height={1920} />
    <Still id="bg-cave-interior" component={() => <BgCaveInterior frame={10} />} width={1080} height={1920} />
    <Still id="bg-cave-ledge" component={() => <BgCaveLedge frame={10} />} width={1080} height={1920} />
    <Still id="bg-cave-ascent" component={() => <BgCaveAscent frame={10} />} width={1080} height={1920} />
    <Still id="bg-hillside" component={() => <BgHillside frame={10} />} width={1080} height={1920} />
    <Still id="bg-bedroom-night" component={() => <BgBedroom time="night" wallShadows={1} frame={10} />} width={1080} height={1920} />
    <Still id="bg-bedroom-predawn" component={() => <BgBedroom time="predawn" frame={10} />} width={1080} height={1920} />
    <Still id="bg-bedroom-sunrise" component={() => <BgBedroom time="sunrise" frame={10} />} width={1080} height={1920} />
    <Still id="bg-harbour-day" component={() => <BgHarbour time="day" frame={10} />} width={1080} height={1920} />
    <Still id="bg-harbour-sunset" component={() => <BgHarbour time="sunset" frame={10} />} width={1080} height={1920} />
    <Still id="bg-harbour-night" component={() => <BgHarbour time="night" frame={10} />} width={1080} height={1920} />
    <Still id="prop-ship" width={1080} height={1920} component={() => (
      <div style={{ position: "absolute", inset: 0 }}>
        <BgHarbour time="day" frame={10} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(290 640) scale(0.5)"><Ship frame={10} progress={0} sail={0} /></g>
          <g transform="translate(790 640) scale(0.5)"><Ship frame={10} progress={0.5} sail={0.5} /></g>
          <g transform="translate(290 1180) scale(0.5)"><Ship frame={10} progress={1} sail={1} /></g>
          <g transform="translate(790 1180) scale(0.5)"><Ship frame={10} progress={0} built={0.55} weathered sail={1} /></g>
          <g transform="translate(540 1560)"><Photo frame={10} /></g>
        </svg>
      </div>
    )} />
    <Composition id="Video10" component={Video10} durationInFrames={V10_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Video08" component={Video08} durationInFrames={V08_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RigTest" component={RigTest} durationInFrames={240} fps={30} width={1080} height={1920} />
  </>
);
