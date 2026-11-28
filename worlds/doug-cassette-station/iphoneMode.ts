export type RoomPerformanceTier = 'desktop' | 'iphone';

export interface IPhoneDeviceSignals {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  coarsePointer?: boolean;
  innerWidth?: number;
  innerHeight?: number;
  search?: string;
  savedProfile?: string | null;
  touchUiClass?: boolean;
}

export interface IPhonePerformanceProfile {
  readonly tier: RoomPerformanceTier;
  readonly isIPhone: boolean;
  readonly enableTouchControls: boolean;
  readonly label: string;
  /** Number of instanced falling rain streaks. */
  readonly rainCount: number;
  /** Floor plane subdivisions (N x N). */
  readonly floorSegments: number;
  /** Static sky dome [widthSegments, heightSegments]. */
  readonly skySegments: readonly [number, number];
  /** Local dynamic PointLight count (warm noodle bar + crosswalk on iPhone). */
  readonly pointLightCount: number;
  /** Procedural equirectangular IBL texture [width, height]. */
  readonly envMapSize: readonly [number, number];
  /** Resolution multiplier for procedural neon sign CanvasTextures. */
  readonly signScale: number;
  /** Number of cloned 32m Blender megabuilding towers (4 inner hero corner towers on iPhone). */
  readonly towerCount: number;
  /** Number of holographic sky koi. */
  readonly koiCount: number;
  /** Steam emitter density multiplier. */
  readonly steamScale: number;
  /** Number of strolling street pedestrians. */
  readonly strollerCount: number;
  /** Number of perpendicular East-West cyber-scooters. */
  readonly scooterCount: number;
  /** Extra exponential fog density on iPhone to blend outer skyline smoothly. */
  readonly fogDensityBoost: number;
}

export const DESKTOP_ROOM_PROFILE: IPhonePerformanceProfile = {
  tier: 'desktop',
  isIPhone: false,
  enableTouchControls: false,
  label: 'Desktop High',
  rainCount: 1800,
  floorSegments: 108,
  skySegments: [32, 20],
  pointLightCount: 5,
  envMapSize: [512, 256],
  signScale: 1.0,
  towerCount: 8,
  koiCount: 7,
  steamScale: 1.0,
  strollerCount: 14,
  scooterCount: 6,
  fogDensityBoost: 0,
};

export const IPHONE_ROOM_PROFILE: IPhonePerformanceProfile = {
  tier: 'iphone',
  isIPhone: true,
  enableTouchControls: true,
  label: 'iPhone Mode',
  rainCount: 520,
  floorSegments: 48,
  skySegments: [20, 12],
  pointLightCount: 2,
  envMapSize: [256, 128],
  signScale: 0.5,
  towerCount: 4,
  koiCount: 3,
  steamScale: 0.5,
  strollerCount: 6,
  scooterCount: 3,
  fogDensityBoost: 0.0018,
};

export function readRoomDeviceSignals(): IPhoneDeviceSignals {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const win = typeof window !== 'undefined' ? window : undefined;
  const doc = typeof document !== 'undefined' ? document : undefined;
  const coarsePointer =
    typeof win?.matchMedia === 'function'
      ? win.matchMedia('(pointer: coarse)').matches
      : false;
  let savedProfile: string | null = null;
  try {
    savedProfile = win?.localStorage?.getItem('portalverse.perf.profile') ?? null;
  } catch {
    savedProfile = null;
  }
  return {
    userAgent: nav?.userAgent ?? '',
    platform: nav?.platform ?? '',
    maxTouchPoints: nav?.maxTouchPoints ?? 0,
    coarsePointer,
    innerWidth: win?.innerWidth ?? 1280,
    innerHeight: win?.innerHeight ?? 720,
    search: win?.location?.search ?? '',
    savedProfile,
    touchUiClass: Boolean(doc?.body?.classList?.contains('touch-ui-active')),
  };
}

/**
 * Detects iPhone / iOS Safari (including iPhone 17e Safari, iOS WebKit, and iPadOS)
 * as well as explicit URL overrides (`?profile=iphone`, `?iphone=1`, `?mobile=1`)
 * so Sector 9 Rain Corner boots automatically into its tuned performant iPhone mode
 * with safe-area iPhone touch controls.
 */
export function detectIPhoneMode(
  signals: IPhoneDeviceSignals = readRoomDeviceSignals(),
): IPhonePerformanceProfile {
  const params = new URLSearchParams(signals.search ?? '');
  const profileParam = (params.get('profile') ?? '').toLowerCase();
  const iphoneParam = (params.get('iphone') ?? '').toLowerCase();
  const mobileParam = (params.get('mobile') ?? '').toLowerCase();

  // Explicit desktop override for debugging
  if (profileParam === 'desktop' || iphoneParam === '0' || iphoneParam === 'false') {
    return DESKTOP_ROOM_PROFILE;
  }

  // Explicit iPhone / mobile override via query string
  if (
    profileParam === 'iphone' ||
    profileParam === 'mobile-lite' ||
    iphoneParam === '1' ||
    iphoneParam === 'true' ||
    mobileParam === '1'
  ) {
    return IPHONE_ROOM_PROFILE;
  }

  const ua = signals.userAgent ?? '';
  const isIOSUA =
    /iPhone|iPod|iPad/i.test(ua) ||
    (signals.platform === 'MacIntel' && (signals.maxTouchPoints ?? 0) > 1);
  const isSavedIPhone =
    signals.savedProfile === 'iphone' || signals.savedProfile === 'mobile-lite';
  const minDim = Math.min(signals.innerWidth ?? 1280, signals.innerHeight ?? 720);
  const isCompactTouchPhone =
    Boolean(signals.coarsePointer && (signals.maxTouchPoints ?? 0) > 0 && minDim <= 520);

  if (isIOSUA || isSavedIPhone || isCompactTouchPhone) {
    return IPHONE_ROOM_PROFILE;
  }

  // Non-iPhone touch tablet or forced touch-ui-active: keep desktop visual quality but enable touch controls
  if (signals.touchUiClass || (signals.coarsePointer && (signals.maxTouchPoints ?? 0) > 0)) {
    return {
      ...DESKTOP_ROOM_PROFILE,
      enableTouchControls: true,
    };
  }

  return DESKTOP_ROOM_PROFILE;
}
