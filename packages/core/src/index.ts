// Composables
export { 
  useCurrentFrame, 
  useCurrentTime,
  useVideoConfig, 
  useIsPlaying,
  provideFrame,
  provideVideoConfig,
  providePlaying,
  type VideoConfig
} from './composables/useFrame';

export {
  useTTS,
  type TTSOptions,
  type TTSState
} from './composables/useTTS';

// Utilities
export { 
  interpolate, 
  interpolateColor, 
  interpolateKeyframes,
  Easing,
  type EasingFunction,
  type ExtrapolateType,
  type InterpolateOptions,
  type Keyframe
} from './utils/interpolate';

export { 
  spring, 
  SpringPresets,
  type SpringConfig 
} from './utils/spring';

// Components
export { default as LoosemotionComposition } from './components/LoosemotionComposition.vue';
export { default as LoosemotionSequence } from './components/LoosemotionSequence.vue';
export { default as LoosemotionTTS } from './components/LoosemotionTTS.vue';

// Vue plugin
import type { App } from 'vue';
import LoosemotionComposition from './components/LoosemotionComposition.vue';
import LoosemotionSequence from './components/LoosemotionSequence.vue';
import LoosemotionTTS from './components/LoosemotionTTS.vue';

export const LoosemotionPlugin = {
  install(app: App) {
    // Auto-register components
    app.component('LoosemotionComposition', LoosemotionComposition);
    app.component('LoosemotionSequence', LoosemotionSequence);
    app.component('LoosemotionTTS', LoosemotionTTS);
  }
};

export default LoosemotionPlugin;
