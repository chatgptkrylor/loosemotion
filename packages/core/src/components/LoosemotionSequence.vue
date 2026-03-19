<template>
  <div 
    v-if="isVisible" 
    class="loosemotion-sequence"
    :style="sequenceStyle"
    :data-sequence-name="name || ''"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, provide, inject, ref, type Ref } from 'vue';
import { frameKey } from '../composables/useFrame';

interface Props {
  /** Starting frame (inclusive) */
  from: number;
  /** Duration in frames */
  durationInFrames: number;
  /** Optional name for debugging */
  name?: string;
  /** Layout mode */
  layout?: 'absolute-fill' | 'none';
  /** Custom styles */
  style?: Record<string, string | number>;
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'none',
  name: ''
});

// Get parent frame
const parentFrame = inject<Ref<number>>(frameKey);
if (!parentFrame) {
  throw new Error('LoosemotionSequence must be used inside a LoosemotionComposition');
}

// Calculate visibility
const endFrame = computed(() => props.from + props.durationInFrames);

const isVisible = computed(() => {
  const frame = parentFrame.value;
  return frame >= props.from && frame < endFrame.value;
});

// Calculate relative frame within this sequence
const relativeFrame = computed(() => {
  return parentFrame.value - props.from;
});

// Provide relative frame to children
provide(frameKey, relativeFrame);

// Styles
const sequenceStyle = computed(() => {
  const base: Record<string, string> = {
    ...props.style
  };

  if (props.layout === 'absolute-fill') {
    base.position = 'absolute';
    base.top = '0';
    base.left = '0';
    base.right = '0';
    base.bottom = '0';
  } else {
    base.position = 'relative';
  }

  return base;
});
</script>

<style scoped>
.loosemotion-sequence {
  box-sizing: border-box;
}
</style>
