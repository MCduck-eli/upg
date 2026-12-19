"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { getExplodedLayout } from "./layout";
import {
  type ShowFraming,
  getShowFraming,
  SHOW_AZIMUTH,
  SHOW_ELEVATION,
  SHOW_SWING,
} from "./presentation-layout";
import { rig } from "./rig";
import { getStationShots, type StationShot } from "./station-layout";

interface Shot {
  azimuth: number;
  elevation: number;
  distance: number;
  target: readonly [number, number, number];
}

/** Distance at which a width x height area fills the viewport. */
function fitDistance(width: number, height: number, fov: number, aspect: number) {
  const tangent = 2 * Math.tan(MathUtils.degToRad(fov) / 2);
  return Math.max(height / tangent, width / (tangent * aspect));
}

const mixShot = (from: Shot, to: Shot, t: number): Shot => ({
  azimuth: MathUtils.lerp(from.azimuth, to.azimuth, t),
  elevation: MathUtils.lerp(from.elevation, to.elevation, t),
  distance: MathUtils.lerp(from.distance, to.distance, t),
  target: [
    MathUtils.lerp(from.target[0], to.target[0], t),
    MathUtils.lerp(from.target[1], to.target[1], t),
    MathUtils.lerp(from.target[2], to.target[2], t),
  ],
});

type Fit = (width: number, height: number) => number;

/** Shot at a fractional position in the list, so the camera glides from one framing to the next. */
function stationShot(shots: readonly StationShot[], journey: number, fit: Fit): Shot {
  const index = Math.min(Math.floor(journey), shots.length - 2);
  const toShot = ({ azimuth, elevation, width, height, target }: StationShot): Shot => ({
    azimuth,
    elevation,
    target,
    distance: fit(width, height),
  });
  return mixShot(toShot(shots[index]), toShot(shots[index + 1]), journey - index);
}

/** Frames the product off-centre, next to the presenter (above him on upright screens). */
function productShot(framing: ShowFraming, aspect: number, swing: number, fit: Fit): Shot {
  const { width, height, shift } = framing;
  const visibleHeight = Math.max(height, width / aspect);
  const azimuth = SHOW_AZIMUTH + MathUtils.lerp(-SHOW_SWING, SHOW_SWING, swing);
  const aside = -shift[0] * visibleHeight * aspect;
  return {
    azimuth,
    elevation: SHOW_ELEVATION,
    distance: fit(width, height),
    target: [Math.cos(azimuth) * aside, -shift[1] * visibleHeight, -Math.sin(azimuth) * aside],
  };
}

export function CameraRig({ calmMotion }: { calmMotion: boolean }) {
  const size = useThree((state) => state.size);
  const aspect = size.width / size.height;
  const parallax = useRef({ x: 0, y: 0 });
  const lookAt = useMemo(() => new Vector3(), []);

  useFrame(({ camera, pointer, clock }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const portrait = aspect < 1;
    const layout = getExplodedLayout(aspect);
    const fit = (width: number, height: number) => fitDistance(width, height, camera.fov, aspect);

    const hero: Shot = {
      azimuth: 0.62,
      elevation: 0.13,
      distance: portrait ? fit(5.3, 8.6) : fit(5.6, 7.5),
      target: [0, portrait ? 0.55 : 0.72, 0],
    };
    const close: Shot = {
      azimuth: 0.16,
      elevation: 0.07,
      distance: portrait ? fit(4.5, 6.4) : fit(5, 5.9),
      target: [-0.1, 0.05, 0],
    };
    const exploded: Shot = {
      azimuth: 0,
      elevation: 0,
      distance: fit(layout.width, layout.height),
      target: [0, 0, 0],
    };
    const { stage, journey } = rig.station;
    const pcShot = mixShot(mixShot(hero, close, rig.approach), exploded, rig.spread);
    const { show } = rig;
    const stationView =
      stage > 0
        ? mixShot(pcShot, stationShot(getStationShots(aspect), journey, fit), stage)
        : pcShot;
    const shot =
      show.stage > 0
        ? mixShot(
            stationView,
            productShot(getShowFraming(size), aspect, show.swing, fit),
            show.stage,
          )
        : stationView;

    const sway = calmMotion ? 0 : 1 - Math.max(rig.spread * 0.75, stage * 0.6);
    parallax.current.x = MathUtils.damp(parallax.current.x, pointer.x * 0.09 * sway, 3, delta);
    parallax.current.y = MathUtils.damp(parallax.current.y, pointer.y * 0.05 * sway, 3, delta);
    const idle = calmMotion ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.07 * (1 - rig.approach);

    const azimuth = shot.azimuth + parallax.current.x + idle;
    const elevation = shot.elevation - parallax.current.y;
    lookAt.set(...shot.target);
    camera.position.set(
      lookAt.x + Math.sin(azimuth) * Math.cos(elevation) * shot.distance,
      lookAt.y + Math.sin(elevation) * shot.distance,
      lookAt.z + Math.cos(azimuth) * Math.cos(elevation) * shot.distance,
    );
    camera.lookAt(lookAt);
  });

  return null;
}
