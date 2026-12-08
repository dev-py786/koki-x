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
  /** True once the title screen and first playable chapter are ready. */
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

type DeferredAsset = {
  img: HTMLImageElement;
  src: string;
  priority: number;
};

function loadImg(): HTMLImageElement {
  const img = new Image();
  img.decoding = "async";
  return img;
}

export function createGameAssets(
  onAnyLoaded?: () => void,
  onProgress?: (loaded: number, total: number, ready: boolean) => void,
): GameAssets {
  const criticalPending: Promise<void>[] = [];
  const deferred: DeferredAsset[] = [];

  const startLoading = (
    img: HTMLImageElement,
    src: string,
    priority: "high" | "low",
  ): Promise<void> =>
    new Promise((resolve) => {
      let settled = false;
      const finish = async () => {
        if (settled) return;
        settled = true;
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onError);

        // Decode before the image is used by Canvas, avoiding a decode stall on first draw.
        if (img.naturalWidth > 0 && typeof img.decode === "function") {
          try {
            await img.decode();
          } catch {
            // A failed decode is treated as a failed asset; rendering code has fallbacks.
          }
        }
        onAnyLoaded?.();
        resolve();
      };
      const onLoad = () => void finish();
      const onError = () => void finish();

      img.fetchPriority = priority;
      img.addEventListener("load", onLoad);
      img.addEventListener("error", onError);
      img.src = src;
      if (img.complete) void finish();
    });

  /**
   * Priority 0 is required for the title/first chapter.
   * Priority 1 is later chapter content, 2 is puzzle UI, and 3 is the ending cinematic.
   */
  const track = (src: string, priority = 0): HTMLImageElement => {
    const img = loadImg();
    if (priority === 0) {
      criticalPending.push(startLoading(img, src, "high"));
    } else {
      deferred.push({ img, src, priority });
    }
    return img;
  };

  const assets: GameAssets = {
    ready: false,
    titleBackdrop: track("/assets/aistudio/_1___0acdeccf.webp"),
    // Used near the finale; load it after regular chapter and puzzle content.
    endingSunrise: track("/assets/aistudio/_2__4c3c779c.webp", 3),
    endingFrames: [],
    chBg: [
      track("/assets/aistudio/_3___6a6052e0.webp"),
      track("/assets/aistudio/_4__ca255a92.webp", 1),
      track("/assets/aistudio/_5__46cdd96a.webp", 1),
      track("/assets/aistudio/_6___f9887922.webp", 1),
      track("/assets/aistudio/_7___b9224d2f.webp", 1),
      track("/assets/aistudio/_8__3c82e6ba.webp", 1),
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
    sunKey: track("/sprites/sun_key.webp", 1),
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
    truthSeal: track("/sprites/truth_seal.webp", 1),
    oiledGear: track("/sprites/oiled_gear.webp", 1),
    solarRobotSleep: track("/sprites/solar_robot_sleep.webp", 1),
    solarRobotAwake: track("/sprites/solar_robot_awake.webp", 1),
    heroRest: track("/sprites/hero_rest.webp", 3),
    endingSunOrb: track("/sprites/ending_sun_orb.webp", 3),
    gateChapters: [
      track("/sprites/gate_ch1.webp"),
      track("/sprites/gate_ch2.webp", 1),
      track("/sprites/gate_ch3.webp", 1),
      track("/sprites/gate_ch4.webp", 1),
      track("/sprites/gate_ch5.webp", 1),
    ],
    pendulumMount: track("/sprites/pendulum_mount.webp"),
    sunKeyStuck: track("/sprites/sun_key_stuck.webp", 3),
    sunSocket: track("/sprites/sun_socket.webp", 3),
    sunKeyBlade: track("/sprites/sun_key_blade.webp", 3),
    heroShutoff: [
      track("/sprites/hero_shutoff_0.webp", 3),
      track("/sprites/hero_shutoff_1.webp", 3),
      track("/sprites/hero_shutoff_2.webp", 3),
      track("/sprites/hero_shutoff_3.webp", 3),
    ],
  };

  // Core interface assets are ready before the first playable screen is shown.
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
  ]) {
    track(uiSrc);
  }

  // Puzzle illustrations are fetched in the background; they are not needed to enter the game.
  for (const puzzleSrc of [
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
    track(puzzleSrc, 2);
  }

  // The ending paintings are deliberately last: they are large and only used at the finale.
  assets.endingFrames = ENDING_ART.map((frame) => track(frame.src, 3));

  // Release the launch screen as soon as the title and first chapter are fully decoded.
  void Promise.all(criticalPending).then(() => {
    assets.ready = true;
    onAnyLoaded?.();
    onProgress?.(criticalPending.length, criticalPending.length, true);

    // Keep background work bounded so decoding does not compete with gameplay.
    const queue = deferred.sort((a, b) => a.priority - b.priority);
    let cursor = 0;
    const worker = async () => {
      while (cursor < queue.length) {
        const item = queue[cursor];
        cursor += 1;
        await startLoading(item.img, item.src, "low");
      }
    };
    const workerCount = Math.min(4, queue.length);
    void Promise.all(Array.from({ length: workerCount }, () => worker()));
  });

  return assets;
}

export function isImgOk(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}
