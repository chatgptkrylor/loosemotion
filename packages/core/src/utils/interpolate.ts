/**
 * Easing functions for animations
 */
export const Easing = {
  linear: (t: number): number => t,
  easeIn: (t: number): number => t * t,
  easeOut: (t: number): number => 1 - (1 - t) * (1 - t),
  easeInOut: (t: number): number => 
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  bounce: (t: number): number => {
    if (t < 1 / 2.75) return 7.5625 * t * t;
    if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
  }
} as const;

export type EasingFunction = (t: number) => number;

/**
 * Extrapolation modes for values outside input range
 */
export type ExtrapolateType = 'extend' | 'clamp' | 'identity';

export interface InterpolateOptions {
  easing?: EasingFunction;
  extrapolateLeft?: ExtrapolateType;
  extrapolateRight?: ExtrapolateType;
}

/**
 * Convert hex color to RGB array
 * Supports 3-digit (#RGB) and 6-digit (#RRGGBB) formats
 */
const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  
  // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
  if (clean.length === 3) {
    const expanded = clean.split('').map(c => c + c).join('');
    const bigint = parseInt(expanded, 16);
    return [
      (bigint >> 16) & 255,
      (bigint >> 8) & 255,
      bigint & 255
    ];
  }
  
  const bigint = parseInt(clean, 16);
  return [
    (bigint >> 16) & 255,
    (bigint >> 8) & 255,
    bigint & 255
  ];
};

/**
 * Interpolate a value from one range to another
 * Similar to Remotion's interpolate function
 * 
 * @param input - Current input value
 * @param inputRange - [min, max] of input range
 * @param outputRange - [min, max] of output range  
 * @param options - Easing and extrapolation options
 * @returns Interpolated value in output range
 * 
 * Example:
 * ```ts
 * const opacity = interpolate(frame, [0, 30], [0, 1], { easing: Easing.easeOut });
 * // At frame 15: opacity = 0.5 (with linear easing)
 * ```
 */
export function interpolate(
  input: number,
  inputRange: [number, number],
  outputRange: [number, number],
  options: InterpolateOptions = {}
): number {
  const { 
    easing = Easing.linear,
    extrapolateLeft = 'extend',
    extrapolateRight = 'extend'
  } = options;

  const [inputMin, inputMax] = inputRange;
  const [outputMin, outputMax] = outputRange;

  // Handle edge case
  if (inputMin === inputMax) {
    return outputMin;
  }

  // Calculate progress (0 to 1)
  let progress = (input - inputMin) / (inputMax - inputMin);

  // Apply extrapolation
  if (progress < 0) {
    switch (extrapolateLeft) {
      case 'clamp':
        progress = 0;
        break;
      case 'identity':
        return input;
    }
  } else if (progress > 1) {
    switch (extrapolateRight) {
      case 'clamp':
        progress = 1;
        break;
      case 'identity':
        return input;
    }
  }

  // Apply easing
  const easedProgress = easing(progress);

  // Map to output range
  return outputMin + (outputMax - outputMin) * easedProgress;
}

/**
 * Interpolate colors between two values
 * 
 * @param input - Current input value
 * @param inputRange - [min, max] of input range
 * @param outputRange - [color1, color2] hex colors
 * @returns Interpolated color
 * 
 * Example:
 * ```ts
 * const color = interpolateColor(frame, [0, 30], ['#ff0000', '#00ff00']);
 * ```
 */
export function interpolateColor(
  input: number,
  inputRange: [number, number],
  outputRange: [string, string]
): string {
  const [r1, g1, b1] = hexToRgb(outputRange[0]);
  const [r2, g2, b2] = hexToRgb(outputRange[1]);

  const progress = interpolate(input, inputRange, [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const r = Math.round(r1 + (r2 - r1) * progress);
  const g = Math.round(g1 + (g2 - g1) * progress);
  const b = Math.round(b1 + (b2 - b1) * progress);

  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Create a series of keyframes for complex animations
 */
export interface Keyframe {
  frame: number;
  value: number;
}

export function interpolateKeyframes(
  currentFrame: number,
  keyframes: Keyframe[],
  options: { easing?: EasingFunction } = {}
): number {
  if (keyframes.length === 0) return 0;
  if (keyframes.length === 1) return keyframes[0].value;

  // Sort keyframes by frame
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  // Find surrounding keyframes
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];

    if (currentFrame >= current.frame && currentFrame <= next.frame) {
      return interpolate(
        currentFrame,
        [current.frame, next.frame],
        [current.value, next.value],
        options
      );
    }
  }

  // Return first or last value if outside range
  return currentFrame < sorted[0].frame 
    ? sorted[0].value 
    : sorted[sorted.length - 1].value;
}
