/**
 * Spring animation configuration
 */
export interface SpringConfig {
  mass?: number;
  stiffness?: number;
  damping?: number;
  overshootClamping?: boolean;
  restVelocityThreshold?: number;
  restDisplacementThreshold?: number;
}

const defaultSpringConfig: Required<SpringConfig> = {
  mass: 1,
  stiffness: 100,
  damping: 10,
  overshootClamping: false,
  restVelocityThreshold: 0.01,
  restDisplacementThreshold: 0.01
};

/**
 * Physics-based spring animation
 * Creates natural, fluid animations using spring physics
 * 
 * @param frame - Current frame number
 * @param fps - Frames per second
 * @param config - Spring configuration
 * @returns Spring value (0 to 1)
 * 
 * Example:
 * ```ts
 * const scale = spring(frame, 30, { stiffness: 200, damping: 15 });
 * ```
 */
export function spring(
  frame: number,
  fps: number,
  config: SpringConfig = {}
): number {
  const {
    mass,
    stiffness,
    damping,
    overshootClamping
  } = { ...defaultSpringConfig, ...config };

  // Handle edge case: frame 0 returns 0
  if (frame <= 0) return 0;

  // Convert stiffness/damping to natural frequency
  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  // Time in seconds
  const t = frame / fps;

  let value: number;

  if (zeta < 1) {
    // Underdamped (oscillates)
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const envelope = Math.exp(-zeta * omega0 * t);
    value = 1 - envelope * (Math.cos(omegaD * t) + (zeta * omega0 / omegaD) * Math.sin(omegaD * t));
  } else if (zeta === 1) {
    // Critically damped
    const envelope = Math.exp(-omega0 * t);
    value = 1 - envelope * (1 + omega0 * t);
  } else {
    // Overdamped
    const r1 = -omega0 * (zeta - Math.sqrt(zeta * zeta - 1));
    const r2 = -omega0 * (zeta + Math.sqrt(zeta * zeta - 1));
    const envelope = Math.exp(-omega0 * (zeta - Math.sqrt(zeta * zeta - 1)) * t);
    value = 1 - envelope * (1 + (r1 - r2) * t);
  }

  // Apply overshoot clamping
  if (overshootClamping && value > 1) {
    return 1;
  }

  // The physics formulas naturally approach 1, no need for recursive settled check
  // Clamp to valid range [0, 1+epsilon] - allow slight overshoot for natural feel
  return Math.max(0, value);
}

/**
 * Preset spring configurations for common effects
 */
export const SpringPresets = {
  /** Default spring - balanced feel */
  default: { mass: 1, stiffness: 100, damping: 10 },
  
  /** Gentle spring - slow and smooth */
  gentle: { mass: 1, stiffness: 120, damping: 14 },
  
  /** Wobbly spring - playful bounce */
  wobbly: { mass: 1, stiffness: 180, damping: 12 },
  
  /** Stiff spring - quick response */
  stiff: { mass: 1, stiffness: 210, damping: 20 },
  
  /** Slow spring - dramatic entrance */
  slow: { mass: 1, stiffness: 60, damping: 10 },
  
  /** Fast spring - snappy */
  fast: { mass: 1, stiffness: 300, damping: 25 }
};
