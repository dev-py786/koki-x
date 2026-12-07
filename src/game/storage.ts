export interface LevelProgress {
  chapter: number;
  solvedIds: string[];
  unlockedIds: string[];
  solvedObjectIds: string[];
  collectedIds: string[];
  activatedIds: string[];
}

export interface SaveData {
  schemaVersion?: 2;
  run: {
    chapter: number;
    score: number;
    oil: number;
    lives: number;
    memories: number[];
    highestChapter?: number;
  };
  checkpoint: {
    x: number;
    y: number;
  };
  levelProgress?: LevelProgress;
}

type ProgressObject = {
  id: string;
  solved?: boolean;
  collected?: boolean;
  activated?: boolean;
  unlockId?: string;
};

function cleanIds(values: Iterable<string>): string[] {
  return [...new Set([...values].filter((id) => typeof id === "string" && id.length > 0 && id.length <= 128))].sort();
}

/** Capture all persistent state for the currently loaded chapter. */
export function captureLevelProgress(
  chapter: number,
  objects: readonly ProgressObject[],
  solvedIds: Iterable<string>,
  unlockedIds: Iterable<string>,
): LevelProgress {
  return {
    chapter: Math.max(0, Math.min(5, Math.trunc(Number.isFinite(chapter) ? chapter : 0))),
    solvedIds: cleanIds(solvedIds),
    unlockedIds: cleanIds(unlockedIds),
    solvedObjectIds: cleanIds(objects.filter((obj) => obj.solved).map((obj) => obj.id)),
    collectedIds: cleanIds(objects.filter((obj) => obj.collected).map((obj) => obj.id)),
    activatedIds: cleanIds(objects.filter((obj) => obj.activated).map((obj) => obj.id)),
  };
}

/** Reapply a saved chapter snapshot to fresh level objects and runtime unlock sets. */
export function restoreLevelProgress(
  progress: LevelProgress | undefined,
  chapter: number,
  objects: readonly ProgressObject[],
  solvedIds: Set<string>,
  unlockedIds: Set<string>,
): void {
  if (!progress || progress.chapter !== chapter) return;

  const solvedObjectIds = new Set([...progress.solvedIds, ...progress.solvedObjectIds]);
  for (const id of progress.solvedIds) solvedIds.add(id);
  for (const id of progress.unlockedIds) unlockedIds.add(id);

  for (const obj of objects) {
    if (solvedObjectIds.has(obj.id)) obj.solved = true;
    if (progress.collectedIds.includes(obj.id)) obj.collected = true;
    if (progress.activatedIds.includes(obj.id)) obj.activated = true;
    if (obj.solved && obj.unlockId) unlockedIds.add(obj.unlockId);
  }
}

function parseStringIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return cleanIds(value.filter((item): item is string => typeof item === "string"));
}

function parseLevelProgress(value: unknown, chapter: number): LevelProgress | undefined {
  if (!value || typeof value !== "object") return undefined;
  const progress = value as Record<string, unknown>;
  if (progress.chapter !== chapter || !Number.isInteger(progress.chapter)) return undefined;
  return {
    chapter,
    solvedIds: parseStringIds(progress.solvedIds),
    unlockedIds: parseStringIds(progress.unlockedIds),
    solvedObjectIds: parseStringIds(progress.solvedObjectIds),
    collectedIds: parseStringIds(progress.collectedIds),
    activatedIds: parseStringIds(progress.activatedIds),
  };
}

/** Parse both legacy saves and the current version; reject corrupt coordinates or run state. */
export function parseSave(raw: string | null): SaveData | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    if (!record.run || typeof record.run !== "object" || !record.checkpoint || typeof record.checkpoint !== "object") {
      return null;
    }

    const run = record.run as Record<string, unknown>;
    const checkpoint = record.checkpoint as Record<string, unknown>;
    if (typeof run.chapter !== "number" || !Number.isInteger(run.chapter) || run.chapter < 0 || run.chapter > 5) {
      return null;
    }
    if (
      typeof checkpoint.x !== "number" ||
      !Number.isFinite(checkpoint.x) ||
      typeof checkpoint.y !== "number" ||
      !Number.isFinite(checkpoint.y) ||
      Math.abs(checkpoint.x) > 100000 ||
      Math.abs(checkpoint.y) > 100000
    ) {
      return null;
    }

    const memories = Array.isArray(run.memories)
      ? [...new Set(run.memories.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 4))]
      : [];
    const highestChapter =
      typeof run.highestChapter === "number" && Number.isInteger(run.highestChapter)
        ? Math.max(0, Math.min(5, run.highestChapter))
        : undefined;
    const finiteOr = (item: unknown, fallback: number) =>
      typeof item === "number" && Number.isFinite(item) ? item : fallback;

    return {
      schemaVersion: 2,
      run: {
        chapter: run.chapter,
        score: Math.max(0, Math.min(1000000000, Math.round(finiteOr(run.score, 0)))),
        oil: Math.max(0, Math.min(999, Math.floor(finiteOr(run.oil, 0)))),
        lives: Math.max(0, Math.min(3, Math.floor(finiteOr(run.lives, 3)))),
        memories,
        ...(highestChapter === undefined ? {} : { highestChapter }),
      },
      checkpoint: { x: checkpoint.x, y: checkpoint.y },
      levelProgress: parseLevelProgress(record.levelProgress, run.chapter),
    };
  } catch {
    return null;
  }
}

const BEST_SCORE_KEY = "last-wind-best-score-v1";
const SAVE_KEY = "last-wind-save-v1";
const MUTE_KEY = "last-wind-muted-v1";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function fa(val: number | string): string {
  return String(val).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

export function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): number {
  const clean = Math.max(0, Math.round(score));
  const best = Math.max(loadBestScore(), clean);
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(best));
  } catch {
    // ignore storage quota errors
  }
  return best;
}

export function loadSave(): SaveData | null {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, schemaVersion: 2 }));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function loadMutedPref(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMutedPref(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // ignore
  }
}

export type GraphicsQuality = "low" | "medium" | "high";
export type ControlKey = "left" | "right" | "up" | "interact";

export interface ControlOffset {
  dx: number;
  dy: number;
}

export interface GameSettings {
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  graphics: GraphicsQuality;
  buttonScale: number;
  buttonOffsets: Record<ControlKey, ControlOffset>;
}

const SETTINGS_KEY = "last-wind-settings-v1";

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  musicVolume: 0.75,
  sfxVolume: 0.75,
  graphics: "high",
  buttonScale: 1,
  buttonOffsets: {
    left: { dx: 0, dy: 0 },
    right: { dx: 0, dy: 0 },
    up: { dx: 0, dy: 0 },
    interact: { dx: 0, dy: 0 },
  },
};

export function clampButtonScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.max(0.75, Math.min(1.45, Math.round(scale * 20) / 20));
}

export function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.75;
  return Math.max(0, Math.min(1, Math.round(volume * 20) / 20));
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        buttonOffsets: {
          left: { ...DEFAULT_SETTINGS.buttonOffsets.left },
          right: { ...DEFAULT_SETTINGS.buttonOffsets.right },
          up: { ...DEFAULT_SETTINGS.buttonOffsets.up },
          interact: { ...DEFAULT_SETTINGS.buttonOffsets.interact },
        },
      };
    }
    const p = JSON.parse(raw) as Partial<GameSettings>;
    const gfx: GraphicsQuality =
      p.graphics === "low" || p.graphics === "medium" || p.graphics === "high"
        ? p.graphics
        : "high";
    const off = p.buttonOffsets ?? ({} as Partial<Record<ControlKey, ControlOffset>>);
    const cleanOff = (k: ControlKey): ControlOffset => ({
      dx: typeof off[k]?.dx === "number" && Number.isFinite(off[k]!.dx) ? Math.max(-400, Math.min(400, off[k]!.dx)) : 0,
      dy: typeof off[k]?.dy === "number" && Number.isFinite(off[k]!.dy) ? Math.max(-400, Math.min(400, off[k]!.dy)) : 0,
    });
    return {
      musicEnabled: p.musicEnabled !== false,
      musicVolume: clampVolume(typeof p.musicVolume === "number" ? p.musicVolume : DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampVolume(typeof p.sfxVolume === "number" ? p.sfxVolume : DEFAULT_SETTINGS.sfxVolume),
      graphics: gfx,
      buttonScale: clampButtonScale(typeof p.buttonScale === "number" ? p.buttonScale : 1),
      buttonOffsets: {
        left: cleanOff("left"),
        right: cleanOff("right"),
        up: cleanOff("up"),
        interact: cleanOff("interact"),
      },
    };
  } catch {
    return {
      ...DEFAULT_SETTINGS,
      buttonOffsets: {
        left: { ...DEFAULT_SETTINGS.buttonOffsets.left },
        right: { ...DEFAULT_SETTINGS.buttonOffsets.right },
        up: { ...DEFAULT_SETTINGS.buttonOffsets.up },
        interact: { ...DEFAULT_SETTINGS.buttonOffsets.interact },
      },
    };
  }
}

export function saveSettings(s: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

