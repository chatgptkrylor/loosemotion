import { ref, computed, provide, inject, readonly, type InjectionKey, type Ref } from 'vue';

// Injection keys
export const frameKey: InjectionKey<Ref<number>> = Symbol('loosemotion:frame');
export const playingKey: InjectionKey<Ref<boolean>> = Symbol('loosemotion:playing');
export const videoConfigKey: InjectionKey<Ref<VideoConfig>> = Symbol('loosemotion:videoConfig');

export interface VideoConfig {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
}

/**
 * Get the current frame number (0-based)
 * Must be used inside a Loosemotion composition
 */
export function useCurrentFrame(): Readonly<Ref<number>> {
  const frame = inject(frameKey);
  if (!frame) {
    throw new Error('useCurrentFrame must be used within a Loosemotion composition');
  }
  return readonly(frame);
}

/**
 * Get the current time in seconds
 */
export function useCurrentTime(): Readonly<Ref<number>> {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  return computed(() => frame.value / config.value.fps);
}

/**
 * Get video configuration (dimensions, fps, duration)
 */
export function useVideoConfig(): Readonly<Ref<VideoConfig>> {
  const config = inject(videoConfigKey);
  if (!config) {
    throw new Error('useVideoConfig must be used within a Loosemotion composition');
  }
  return readonly(config);
}

/**
 * Check if playback is currently playing
 */
export function useIsPlaying(): Readonly<Ref<boolean>> {
  const playing = inject(playingKey);
  if (!playing) {
    throw new Error('useIsPlaying must be used within a Loosemotion composition');
  }
  return readonly(playing);
}

/**
 * Provide frame context (used by LoosemotionComposition)
 */
export function provideFrame(frame: Ref<number>): void {
  provide(frameKey, frame);
}

/**
 * Provide video config context
 */
export function provideVideoConfig(config: Ref<VideoConfig>): void {
  provide(videoConfigKey, config);
}

/**
 * Provide playing state
 */
export function providePlaying(playing: Ref<boolean>): void {
  provide(playingKey, playing);
}
