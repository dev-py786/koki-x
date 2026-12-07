export interface HeroFrames {
  idle: HTMLImageElement[];
  walk: HTMLImageElement[];
  jumpPrep: HTMLImageElement;
  jumpAir: HTMLImageElement;
  land: HTMLImageElement;
  climb: HTMLImageElement[];
  hurt: HTMLImageElement[];
}

export interface GameAssets {
  ready: boolean;
  titleBackdrop: HTMLImageElement;
  endingSunrise: HTMLImageElement;
  endingFrames: HTMLImageElement[];
  chBg: HTMLImageElement[];
  hero: HeroFrames;
  citizenSleep: HTMLImageElement;
  citizenAwake: HTMLImageElement;
  drone: HTMLImageElement;
  barrel: HTMLImageElement;
  oilDrop: HTMLImageElement;
  savePedestal: HTMLImageElement;
  memoryShard: HTMLImageElement;
  steamValve: HTMLImageElement;
  icicle: HTMLImageElement;
  sunKey: HTMLImageElement;
  astrolabeCrest: HTMLImageElement;
  brassPlate: HTMLImageElement;
  // Phase 2 environment, props & traps
  tileBrass: HTMLImageElement;
  tileStone: HTMLImageElement;
  tileIce: HTMLImageElement;
  tileBridge: HTMLImageElement;
  railingBrass: HTMLImageElement;
  railingIron: HTMLImageElement;
  gateLocked: HTMLImageElement;
  gateOpen: HTMLImageElement;
  consoleDormant: HTMLImageElement;
  consoleActive: HTMLImageElement;
  dryGear: HTMLImageElement;
  springPad: HTMLImageElement;
  ladderSegment: HTMLImageElement;
  frostSpikes: HTMLImageElement;
  pendulumSaw: HTMLImageElement;
  frostBolt: HTMLImageElement;
  truthSeal: HTMLImageElement;
  // Phase 3 assets (solar robots, oiled gear, ending scene sprites)
  oiledGear: HTMLImageElement;
  solarRobotSleep: HTMLImageElement;
  solarRobotAwake: HTMLImageElement;
  heroRest: HTMLImageElement;
  endingSunOrb: HTMLImageElement;
  // Chapter-themed exit portals & ceiling pendulum bracket
  gateChapters: HTMLImageElement[];
  pendulumMount: HTMLImageElement;
  // Stuck key + socket & hero power-down sequence
  sunKeyStuck: HTMLImageElement;
  sunSocket: HTMLImageElement;
  sunKeyBlade: HTMLImageElement;
  heroShutoff: HTMLImageElement[];
}

import { ENDING_ART } from "./endingArt";

function loadImg(): HTMLImageElement {
  const img = new Image();
  img.decoding = "async";
  img.loading = "eager";
  return img;
}

export function createGameAssets(
  onAnyLoaded?: () => void,
  onProgress?: (loaded: number, total: number, ready: boolean) => void,
): GameAssets {
  const pending: Promise<void>[] = [];
  let doneCount = 0;
  let totalCount = 0;

  const notify = () => {
    onAnyLoaded?.();
    onProgress?.(doneCount, Math.max(1, totalCount), doneCount >= totalCount);
  };

  const track = (src: string): HTMLImageElement => {
    totalCount += 1;
    const img = loadImg();
    pending.push(
      new Promise((resolve) => {
        let settled = false;
        const finish = async () => {
          if (settled) return;
          settled = true;
          img.removeEventListener("load", onLoad);
          img.removeEventListener("error", onError);

          // The load event means bytes arrived; decode() means the complete bitmap is ready
          // for Canvas/DOM painting. Do not mark the game ready before this finishes.
          if (img.naturalWidth > 0 && typeof img.decode === "function") {
            try {
              await img.decode();
            } catch {
              // A failed decode is treated as a failed asset; rendering code has fallbacks.
            }
          }
          doneCount += 1;
          notify();
          resolve();
        };
        const onLoad = () => void finish();
        const onError = () => void finish();

        img.addEventListener("load", onLoad);
        img.addEventListener("error", onError);
        img.src = src;
        if (img.complete) void finish();
      }),
    );
    return img;
  };

  // Ending story paintings are PNG assets; track them like the other game images.
  const endingFrames: HTMLImageElement[] = ENDING_ART.map((frame) => track(frame.src));

  const assets: GameAssets = {
    ready: false,
    titleBackdrop: track("/assets/aistudio/_1___0acdeccf.webp"),
    endingSunrise: track("/assets/aistudio/_2__4c3c779c.webp"),
    endingFrames,
    chBg: [
      track("/assets/aistudio/_3___6a6052e0.webp"),
      track("/assets/aistudio/_4__ca255a92.webp"),
      track("/assets/aistudio/_5__46cdd96a.webp"),
      track("/assets/aistudio/_6___f9887922.webp"),
      track("/assets/aistudio/_7___b9224d2f.webp"),
      track("/assets/aistudio/_8__3c82e6ba.webp"),
    ],
    hero: {
      idle: [
        track("/sprites/hero_idle_0.webp"),
        track("/sprites/hero_idle_1.webp"),
        track("/sprites/hero_idle_2.webp"),
        track("/sprites/hero_idle_3.webp"),
      ],
      walk: [
        track("/sprites/hero_walk_0.webp"),
        track("/sprites/hero_walk_1.webp"),
        track("/sprites/hero_walk_2.webp"),
        track("/sprites/hero_walk_3.webp"),
      ],
      jumpPrep: track("/sprites/hero_jump_prep.webp"),
      jumpAir: track("/sprites/hero_jump_air.webp"),
      land: track("/sprites/hero_land.webp"),
      climb: [
        track("/sprites/hero_climb_0.webp"),
        track("/sprites/hero_climb_1.webp"),
      ],
      hurt: [
        track("/sprites/hero_hurt_0.webp"),
        track("/sprites/hero_hurt_1.webp"),
        track("/sprites/hero_hurt_2.webp"),
        track("/sprites/hero_hurt_3.webp"),
      ],
    },
    citizenSleep: track("/sprites/citizen_sleep.webp"),
    citizenAwake: track("/sprites/citizen_awake.webp"),
    drone: track("/sprites/drone.webp"),
    barrel: track("/sprites/barrel.webp"),
    oilDrop: track("/sprites/oil_drop.webp"),
    savePedestal: track("/sprites/save_pedestal.webp"),
    memoryShard: track("/sprites/memory_shard.webp"),
    steamValve: track("/sprites/steam_valve.webp"),
    icicle: track("/sprites/icicle.webp"),
    sunKey: track("/sprites/sun_key.webp"),
    astrolabeCrest: track("/sprites/astrolabe_crest.webp"),
    brassPlate: track("/assets/aistudio/_17__e8eabf79.webp"),
    tileBrass: track("/sprites/tile_brass.webp"),
    tileStone: track("/sprites/tile_stone.webp"),
    tileIce: track("/sprites/tile_ice.webp"),
    tileBridge: track("/sprites/tile_bridge.webp"),
    railingBrass: track("/sprites/railing_brass.webp"),
    railingIron: track("/sprites/railing_iron.webp"),
    gateLocked: track("/sprites/gate_locked.webp"),
    gateOpen: track("/sprites/gate_open.webp"),
    consoleDormant: track("/sprites/console_dormant.webp"),
    consoleActive: track("/sprites/console_active.webp"),
    dryGear: track("/sprites/dry_gear.webp"),
    springPad: track("/sprites/spring_pad.webp"),
    ladderSegment: track("/sprites/ladder_segment.webp"),
    frostSpikes: track("/sprites/frost_spikes.webp"),
    pendulumSaw: track("/sprites/pendulum_saw.webp"),
    frostBolt: track("/sprites/frost_bolt.webp"),
    truthSeal: track("/sprites/truth_seal.webp"),
    oiledGear: track("/sprites/oiled_gear.webp"),
    solarRobotSleep: track("/sprites/solar_robot_sleep.webp"),
    solarRobotAwake: track("/sprites/solar_robot_awake.webp"),
    heroRest: track("/sprites/hero_rest.webp"),
    endingSunOrb: track("/sprites/ending_sun_orb.webp"),
    gateChapters: [
      track("/sprites/gate_ch1.webp"),
      track("/sprites/gate_ch2.webp"),
      track("/sprites/gate_ch3.webp"),
      track("/sprites/gate_ch4.webp"),
      track("/sprites/gate_ch5.webp"),
    ],
    pendulumMount: track("/sprites/pendulum_mount.webp"),
    sunKeyStuck: track("/sprites/sun_key_stuck.webp"),
    sunSocket: track("/sprites/sun_socket.webp"),
    sunKeyBlade: track("/sprites/sun_key_blade.webp"),
    heroShutoff: [
      track("/sprites/hero_shutoff_0.webp"),
      track("/sprites/hero_shutoff_1.webp"),
      track("/sprites/hero_shutoff_2.webp"),
      track("/sprites/hero_shutoff_3.webp"),
    ],
  };

  // Preload DOM UI button/HUD assets too so the title & controls never pop in late
  for (const uiSrc of [
    "/sprites/btn_primary.webp",
    "/sprites/btn_ghost.webp",
    "/sprites/hud_bar_frame.webp",
    "/sprites/hud_heart.webp",
    "/sprites/hud_key_on.webp",
    "/sprites/hud_key_off.webp",
    "/sprites/touch_left.webp",
    "/sprites/touch_right.webp",
    "/sprites/touch_up.webp",
    "/sprites/touch_interact.webp",
    "/sprites/touch_pause.webp",
    "/sprites/touch_settings.webp",
    "/sprites/touch_sound.webp",
    "/sprites/touch_home.webp",
    "/sprites/puzzle_gear_off.webp",
    "/sprites/puzzle_gear_on.webp",
    "/sprites/puzzle_ice_tile.webp",
    "/sprites/puzzle_valve_wheel.webp",
    "/sprites/puzzle_pipe_cross.webp",
    "/sprites/puzzle_pipe_straight.webp",
    "/sprites/puzzle_pipe_tee.webp",
    "/sprites/puzzle_pipe_elbow.webp",
    "/sprites/puzzle_echo_0.webp",
    "/sprites/puzzle_echo_1.webp",
    "/sprites/puzzle_echo_2.webp",
    "/sprites/puzzle_echo_3.webp",
    "/sprites/puzzle_prism.webp",
    "/sprites/puzzle_mirror.webp",
    "/sprites/puzzle_mirror_on.webp",
    "/sprites/puzzle_mirror_off.webp",
    "/sprites/puzzle_vial_0.webp",
    "/sprites/puzzle_vial_1.webp",
    "/sprites/puzzle_vial_2.webp",
    "/sprites/puzzle_vial_3.webp",
    "/sprites/puzzle_vial_4.webp",
    "/sprites/solved_emblem.webp",
    "/sprites/puzzle_pulse_dial.webp",
  ]) {
    track(uiSrc);
  }

  Promise.all(pending).then(() => {
    assets.ready = true;
    onAnyLoaded?.();
    onProgress?.(totalCount, totalCount, true);
  });

  return assets;
}

export function isImgOk(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}
