<template>
  <div 
    class="loosemotion-composition" 
    :style="containerStyle"
    ref="containerRef"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, provide, watch, onMounted, onUnmounted } from 'vue';
import { useRafFn } from '@vueuse/core';
import { 
  provideFrame, 
  provideVideoConfig, 
  providePlaying,
  type VideoConfig 
} from '../composables/useFrame';

interface Props {
  /** Unique name for this composition */
  name?: string;
  /** Duration in frames (e.g., 300 for 10 seconds at 30fps) */
  durationInFrames: number;
  /** Frames per second (default: 30) */
  fps?: number;
  /** Width in pixels (default: 1920) */
  width?: number;
  /** Height in pixels (default: 1080) */
  height?: number;
  /** Whether to autoplay */
  autoPlay?: boolean;
  /** Whether to loop */
  loop?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  fps: 30,
  width: 1920,
  height: 1080,
  autoPlay: false,
  loop: false
});

const emit = defineEmits<{
  (e: 'frame', frame: number): void;
  (e: 'complete'): void;
}>();

// Reactive state
const currentFrame = ref(0);
const isPlaying = ref(props.autoPlay);
const containerRef = ref<HTMLDivElement>();

// Video configuration
const videoConfig = computed<VideoConfig>(() => ({
  width: props.width,
  height: props.height,
  fps: props.fps,
  durationInFrames: props.durationInFrames
}));

// Provide context to children
provideFrame(currentFrame);
provideVideoConfig(videoConfig);
providePlaying(isPlaying);

// Container styles
const containerStyle = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`,
  position: 'relative' as const,
  overflow: 'hidden',
  background: '#000'
}));

// Animation loop using requestAnimationFrame
const { pause, resume } = useRafFn(() => {
  if (currentFrame.value >= props.durationInFrames - 1) {
    if (props.loop) {
      currentFrame.value = 0;
    } else {
      isPlaying.value = false;
      emit('complete');
    }
  } else {
    currentFrame.value++;
    emit('frame', currentFrame.value);
  }
}, { immediate: false });

// Watch playing state
watch(isPlaying, (playing) => {
  if (playing) {
    resume();
  } else {
    pause();
  }
});

// Expose methods for parent control
defineExpose({
  play: () => { isPlaying.value = true; },
  pause: () => { isPlaying.value = false; },
  seek: (frame: number) => {
    currentFrame.value = Math.max(0, Math.min(frame, props.durationInFrames - 1));
  },
  getCurrentFrame: () => currentFrame.value,
  isPlaying: () => isPlaying.value
});

// Handle visibility change (pause when tab hidden)
const handleVisibilityChange = () => {
  if (document.hidden && isPlaying.value) {
    pause();
  }
};

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange);
  if (props.autoPlay) {
    resume();
  }
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  pause();
});
</script>

<style scoped>
.loosemotion-composition {
  box-sizing: border-box;
}
</style>
