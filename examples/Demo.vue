<template>
  <div class="demo-page">
    <h1>Loosemotion Demo</h1>
    
    <div class="controls">
      <button @click="togglePlay">{{ isPlaying ? '⏸ Pause' : '▶ Play' }}</button>
      <button @click="seek(0)">⏮ Reset</button>
      <span class="frame-counter">Frame: {{ currentFrame }} / 180</span>
    </div>

    <!-- Main Composition -->
    <LoosemotionComposition
      ref="compositionRef"
      name="DemoVideo"
      :duration-in-frames="180"
      :fps="30"
      :width="800"
      :height="450"
      @frame="onFrame"
      @complete="onComplete"
    >
      <!-- Background sequence (entire duration) -->
      <LoosemotionSequence 
        :from="0" 
        :duration-in-frames="180"
        layout="absolute-fill"
      >
        <div class="gradient-bg" :style="{ background: gradientColor }" />
      </LoosemotionSequence>

      <!-- Title sequence (0-60 frames) -->
      <LoosemotionSequence :from="0" :duration-in-frames="60">
        <div class="title-card" :style="titleStyle">
          <h2>Welcome to Loosemotion</h2>
          <p>Create videos with Vue.js</p>
        </div>
      </LoosemotionSequence>

      <!-- Content sequence (30-120 frames) -->
      <LoosemotionSequence :from="30" :duration-in-frames="90">
        <div class="content-card" :style="contentStyle">
          <div class="feature">
            <span class="icon">🎬</span>
            <span>Frame-based animations</span>
          </div>
          <div class="feature">
            <span class="icon">🌊</span>
            <span>Spring physics</span>
          </div>
          <div class="feature">
            <span class="icon">📐</span>
            <span>Interpolated values</span>
          </div>
        </div>
      </LoosemotionSequence>

      <!-- Outro sequence (120-180 frames) -->
      <LoosemotionSequence :from="120" :duration-in-frames="60">
        <div class="outro-card" :style="outroStyle">
          <h2>Built with Vue 3</h2>
          <div class="vue-logo">⚡</div>
        </div>
      </LoosemotionSequence>

    </LoosemotionComposition>

    <div class="code-example">
      <h3>How it works:</h3>
      <pre>{{ codeExample }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  LoosemotionComposition, 
  LoosemotionSequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  SpringPresets
} from 'loosemotion';

const compositionRef = ref<InstanceType<typeof LoosemotionComposition>>();
const currentFrame = ref(0);
const isPlaying = ref(false);

const togglePlay = () => {
  if (compositionRef.value) {
    if (isPlaying.value) {
      compositionRef.value.pause();
    } else {
      compositionRef.value.play();
    }
    isPlaying.value = !isPlaying.value;
  }
};

const seek = (frame: number) => {
  compositionRef.value?.seek(frame);
};

const onFrame = (frame: number) => {
  currentFrame.value = frame;
};

const onComplete = () => {
  isPlaying.value = false;
};

// Animation styles computed from frame
const titleStyle = computed(() => {
  const frame = currentFrame.value;
  const opacity = interpolate(frame, [0, 20], [0, 1]);
  const translateY = interpolate(frame, [0, 30], [50, 0], { 
    easing: Easing.easeOut 
  });
  const scale = spring(frame, 30, SpringPresets.gentle);
  
  return {
    opacity,
    transform: `translateY(${translateY}px) scale(${scale})`,
    transition: 'none'
  };
});

const contentStyle = computed(() => {
  const frame = currentFrame.value;
  const opacity = interpolate(frame, [0, 15], [0, 1]);
  const translateX = interpolate(frame, [0, 20], [-100, 0], {
    easing: Easing.easeOut
  });
  
  return {
    opacity,
    transform: `translateX(${translateX}px)`
  };
});

const outroStyle = computed(() => {
  const frame = currentFrame.value;
  const opacity = interpolate(frame, [0, 20], [0, 1]);
  const rotate = interpolate(frame, [0, 30], [-10, 0], {
    easing: Easing.easeOut
  });
  
  return {
    opacity,
    transform: `rotate(${rotate}deg)`
  };
});

const gradientColor = computed(() => {
  const frame = currentFrame.value;
  const hue = interpolate(frame, [0, 180], [200, 280]);
  return `linear-gradient(135deg, hsl(${hue}, 70%, 20%), hsl(${hue + 40}, 70%, 15%))`;
});

const codeExample = `
<LoosemotionComposition
  :duration-in-frames="180"
  :fps="30"
  :width="1920"
  :height="1080"
>
  <LoosemotionSequence :from="0" :duration-in-frames="60">
    <div :style="{
      opacity: interpolate(frame, [0, 30], [0, 1]),
      transform: \`scale(\${spring(frame, 30)})\`
    }">
      Hello World!
    </div>
  </LoosemotionSequence>
</LoosemotionComposition>
`.trim();
</script>

<style scoped>
.demo-page {
  padding: 40px;
  background: #0a0a0a;
  color: #fff;
  min-height: 100vh;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  font-size: 2.5rem;
  background: linear-gradient(90deg, #42b883, #35495e);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.controls {
  display: flex;
  justify-content: center;
  gap: 15px;
  align-items: center;
  margin-bottom: 30px;
}

.controls button {
  padding: 10px 20px;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}

.controls button:hover {
  background: #369870;
}

.frame-counter {
  font-family: monospace;
  color: #888;
}

:deep(.loosemotion-composition) {
  margin: 0 auto 40px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.gradient-bg {
  position: absolute;
  inset: 0;
}

.title-card, .content-card, .outro-card {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 40px;
}

.title-card h2 {
  font-size: 2.5rem;
  margin-bottom: 15px;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.title-card p {
  font-size: 1.2rem;
  opacity: 0.8;
}

.feature {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 25px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  margin: 10px 0;
  backdrop-filter: blur(10px);
}

.feature .icon {
  font-size: 1.5rem;
}

.vue-logo {
  font-size: 5rem;
  margin-top: 20px;
}

.code-example {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: #1a1a1a;
  border-radius: 12px;
}

.code-example h3 {
  margin-bottom: 15px;
  color: #42b883;
}

.code-example pre {
  background: #0a0a0a;
  padding: 20px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 0.85rem;
  line-height: 1.6;
}
</style>

