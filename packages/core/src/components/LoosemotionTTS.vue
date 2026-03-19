<template>
  <audio
    v-if="state.audioUrl"
    ref="audioRef"
    :src="state.audioUrl"
    :volume="volume"
    @ended="onEnded"
    @error="onError"
  />
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useTTS, type TTSOptions } from '../composables/useTTS';
import { useCurrentFrame } from '../composables/useFrame';

const props = withDefaults(defineProps<TTSOptions>(), {
  rate: 1,
  pitch: 1,
  volume: 1,
  startFrame: 0,
  provider: 'web'
});

const emit = defineEmits<{
  ready: [duration: number];
  error: [error: Error];
  ended: [];
}>();

const audioRef = ref<HTMLAudioElement | null>(null);
const currentFrame = useCurrentFrame();

const { 
  generate, 
  playAtFrame, 
  stop, 
  state, 
  bindAudio,
  durationInFrames 
} = useTTS(props);

// Bind audio element
watch(audioRef, (el) => {
  if (el) bindAudio(el);
});

// Watch frame changes and play at start frame
watch(currentFrame, (frame) => {
  playAtFrame(frame.value);
});

// Generate on mount
onMounted(async () => {
  try {
    await generate();
    emit('ready', state.value.duration);
  } catch (err) {
    emit('error', err as Error);
  }
});

// Cleanup on unmount
onUnmounted(() => {
  stop();
});

const onEnded = () => {
  emit('ended');
};

const onError = (e: Event) => {
  emit('error', new Error(`Audio playback error: ${e}`));
};

// Expose for parent access
defineExpose({
  generate,
  stop,
  state,
  durationInFrames
});
</script>