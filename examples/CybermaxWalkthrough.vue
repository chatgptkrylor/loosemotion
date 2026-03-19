<template>
  <div class="walkthrough-page">
    <div class="controls">
      <button @click="togglePlay">{{ isPlaying ? '⏸ Pause' : '▶ Play Walkthrough' }}</button>
      <button @click="seek(0)">⏮ Restart</button>
      <span class="progress">Frame {{ currentFrame }} / 600 ({{ Math.round(currentFrame/30) }}s)</span>
    </div>

    <LoosemotionComposition
      ref="compositionRef"
      name="CybermaxWalkthrough"
      :duration-in-frames="600"
      :fps="30"
      :width="1920"
      :height="1080"
      @frame="onFrame"
    >
      <!-- Background -->
      <LoosemotionSequence :from="0" :duration-in-frames="600" layout="absolute-fill">
        <div class="bg-gradient" :style="{ opacity: bgOpacity }" />
      </LoosemotionSequence>

      <!-- SCENE 1: Intro (0-90 frames = 3s) -->
      <LoosemotionSequence :from="0" :duration-in-frames="90">
        <div class="scene intro">
          <div class="logo-container" :style="logoStyle">
            <div class="logo-icon">⚡</div>
            <div class="logo-text">Cybermax Solutions</div>
          </div>
          <div class="tagline" :style="taglineStyle">
            Custom Software Development & AI Consulting
          </div>
          <div class="location" :style="locationStyle">
            📍 Mumbai, India
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 2: Hero Headline (60-180 frames = 4s) -->
      <LoosemotionSequence :from="60" :duration-in-frames="120">
        <div class="scene hero">
          <div class="headline" :style="headlineStyle">
            Custom Software & AI Solutions
          </div>
          <div class="subheadline" :style="subheadlineStyle">
            That Automate Business Processes and Reduce Costs
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 3: Services (150-360 frames = 7s) -->
      <LoosemotionSequence :from="150" :duration-in-frames="210">
        <div class="scene services">
          <div class="section-title" :style="servicesTitleStyle">
            Our Services
          </div>
          
          <div class="service-cards">
            <!-- Card 1: Web Dev -->
            <div class="service-card" :style="card1Style">
              <div class="card-icon">🌐</div>
              <div class="card-title">Web Application Development</div>
              <div class="card-desc">Crafting scalable & sturdy web applications for your enterprise needs</div>
            </div>

            <!-- Card 2: Integration -->
            <div class="service-card" :style="card2Style">
              <div class="card-icon">🔗</div>
              <div class="card-title">Application Integration</div>
              <div class="card-desc">Efficient ways to share data and processes for smooth functioning</div>
            </div>

            <!-- Card 3: Custom Software -->
            <div class="service-card" :style="card3Style">
              <div class="card-icon">⚙️</div>
              <div class="card-title">Custom Software Development</div>
              <div class="card-desc">Engineering solutions that span across your business</div>
            </div>
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 4: Clients (330-480 frames = 5s) -->
      <LoosemotionSequence :from="330" :duration-in-frames="150">
        <div class="scene clients">
          <div class="clients-headline" :style="clientsHeadlineStyle">
            <span class="highlight">100+</span> Customers
          </div>
          <div class="clients-sub" :style="clientsSubStyle">
            From Startups to Global Enterprises
          </div>
          <div class="client-logos" :style="logosStyle">
            <div class="logo-item">🏦 HDFC</div>
            <div class="logo-item">🏛️ OECD</div>
            <div class="logo-item">🎓 Harvard</div>
            <div class="logo-item">🏢 Kotak</div>
            <div class="logo-item">💼 Reliance</div>
            <div class="logo-item">🌐 Benchmark</div>
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 5: Testimonial (450-570 frames = 4s) -->
      <LoosemotionSequence :from="450" :duration-in-frames="120">
        <div class="scene testimonial">
          <div class="quote-mark" :style="quoteMarkStyle">"️</div>
          <div class="quote-text" :style="quoteTextStyle">
            Cybermax Solutions has been the best software development company that has worked with Benchmark for more than a decade now. They are extremely reliable and have been developing scalable solutions that allow us to meet the needs of our clients.
          </div>
          <div class="quote-author" :style="quoteAuthorStyle">
            <strong>Curt Keller</strong>
            <br/>CEO, Benchmark Group, USA
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 6: Technologies (540-600 frames = 2s) -->
      <LoosemotionSequence :from="540" :duration-in-frames="60">
        <div class="scene technologies">
          <div class="tech-title" :style="techTitleStyle">Technologies We Use</div>
          <div class="tech-grid" :style="techGridStyle">
            <div class="tech-item"><span class="tech-dot net"></span>.NET</div>
            <div class="tech-item"><span class="tech-dot java"></span>Java</div>
            <div class="tech-item"><span class="tech-dot php"></span>PHP</div>
            <div class="tech-item"><span class="tech-dot python"></span>Python</div>
            <div class="tech-item"><span class="tech-dot ai"></span>AI/ML</div>
            <div class="tech-item"><span class="tech-dot cloud"></span>Cloud</div>
          </div>
        </div>
      </LoosemotionSequence>

      <!-- SCENE 7: Outro (570-600 frames = 1s) -->
      <LoosemotionSequence :from="570" :duration-in-frames="30">
        <div class="scene outro">
          <div class="outro-text" :style="outroStyle">
            🚀 Let's Build Something Amazing Together
          </div>
          <div class="website" :style="websiteStyle">
            www.cybermaxsolutions.com
          </div>
        </div>
      </LoosemotionSequence>

    </LoosemotionComposition>

    <div class="info">
      <h3>Cybermax Solutions Website Walkthrough</h3>
      <p>Created with <strong>Loosemotion</strong> - Vue.js Video Animation Framework</p>
      <ul>
        <li>⏱️ Duration: 20 seconds (600 frames @ 30fps)</li>
        <li>🎬 7 animated scenes</li>
        <li>✨ Spring physics & interpolated animations</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  LoosemotionComposition,
  LoosemotionSequence,
  interpolate,
  spring,
  Easing
} from '../packages/core/src/index';

const compositionRef = ref<InstanceType<typeof LoosemotionComposition>>();
const currentFrame = ref(0);
const isPlaying = ref(false);

const togglePlay = () => {
  if (compositionRef.value) {
    if (isPlaying.value) compositionRef.value.pause();
    else compositionRef.value.play();
    isPlaying.value = !isPlaying.value;
  }
};

const seek = (frame: number) => compositionRef.value?.seek(frame);
const onFrame = (frame: number) => { currentFrame.value = frame; };

// Background opacity
const bgOpacity = computed(() => {
  const f = currentFrame.value;
  if (f < 30) return interpolate(f, [0, 30], [0, 1]);
  if (f > 570) return interpolate(f, [570, 600], [1, 0]);
  return 1;
});

// SCENE 1: Intro animations
const logoStyle = computed(() => {
  const f = currentFrame.value;
  const scale = spring(f, 30, { stiffness: 150, damping: 12 });
  const opacity = interpolate(f, [0, 20], [0, 1]);
  return {
    transform: `scale(${scale})`,
    opacity
  };
});

const taglineStyle = computed(() => {
  const f = currentFrame.value;
  const opacity = interpolate(f, [20, 50], [0, 1]);
  const translateY = interpolate(f, [20, 50], [30, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

const locationStyle = computed(() => {
  const f = currentFrame.value;
  const opacity = interpolate(f, [40, 70], [0, 1]);
  return { opacity };
});

// SCENE 2: Hero animations
const headlineStyle = computed(() => {
  const f = currentFrame.value - 60;
  const opacity = interpolate(f, [0, 30], [0, 1]);
  const translateX = interpolate(f, [0, 40], [-100, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateX(${translateX}px)`
  };
});

const subheadlineStyle = computed(() => {
  const f = currentFrame.value - 60;
  const opacity = interpolate(f, [20, 50], [0, 1]);
  const translateX = interpolate(f, [20, 60], [100, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateX(${translateX}px)`
  };
});

// SCENE 3: Services animations
const servicesTitleStyle = computed(() => {
  const f = currentFrame.value - 150;
  const opacity = interpolate(f, [0, 20], [0, 1]);
  const scale = interpolate(f, [0, 30], [0.8, 1], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `scale(${scale})`
  };
});

const card1Style = computed(() => {
  const f = currentFrame.value - 150;
  const delay = 30;
  const opacity = interpolate(f, [delay, delay + 20], [0, 1]);
  const translateY = interpolate(f, [delay, delay + 40], [50, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

const card2Style = computed(() => {
  const f = currentFrame.value - 150;
  const delay = 60;
  const opacity = interpolate(f, [delay, delay + 20], [0, 1]);
  const translateY = interpolate(f, [delay, delay + 40], [50, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

const card3Style = computed(() => {
  const f = currentFrame.value - 150;
  const delay = 90;
  const opacity = interpolate(f, [delay, delay + 20], [0, 1]);
  const translateY = interpolate(f, [delay, delay + 40], [50, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

// SCENE 4: Clients animations
const clientsHeadlineStyle = computed(() => {
  const f = currentFrame.value - 330;
  const scale = spring(f, 30, { stiffness: 120, damping: 10 });
  return {
    transform: `scale(${scale})`
  };
});

const clientsSubStyle = computed(() => {
  const f = currentFrame.value - 330;
  const opacity = interpolate(f, [20, 50], [0, 1]);
  return { opacity };
});

const logosStyle = computed(() => {
  const f = currentFrame.value - 330;
  const opacity = interpolate(f, [40, 80], [0, 1]);
  const translateY = interpolate(f, [40, 80], [30, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

// SCENE 5: Testimonial animations
const quoteMarkStyle = computed(() => {
  const f = currentFrame.value - 450;
  const opacity = interpolate(f, [0, 20], [0, 0.3]);
  const scale = spring(f, 25, { stiffness: 100, damping: 8 });
  return {
    opacity,
    transform: `scale(${scale})`
  };
});

const quoteTextStyle = computed(() => {
  const f = currentFrame.value - 450;
  const opacity = interpolate(f, [10, 40], [0, 1]);
  return { opacity };
});

const quoteAuthorStyle = computed(() => {
  const f = currentFrame.value - 450;
  const opacity = interpolate(f, [40, 70], [0, 1]);
  const translateX = interpolate(f, [40, 70], [50, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateX(${translateX}px)`
  };
});

// SCENE 6: Technologies animations
const techTitleStyle = computed(() => {
  const f = currentFrame.value - 540;
  const opacity = interpolate(f, [0, 15], [0, 1]);
  return { opacity };
});

const techGridStyle = computed(() => {
  const f = currentFrame.value - 540;
  const opacity = interpolate(f, [10, 30], [0, 1]);
  const scale = interpolate(f, [10, 30], [0.9, 1], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `scale(${scale})`
  };
});

// SCENE 7: Outro animations
const outroStyle = computed(() => {
  const f = currentFrame.value - 570;
  const opacity = interpolate(f, [0, 15], [0, 1]);
  const translateY = interpolate(f, [0, 20], [20, 0], { easing: Easing.easeOut });
  return {
    opacity,
    transform: `translateY(${translateY}px)`
  };
});

const websiteStyle = computed(() => {
  const f = currentFrame.value - 570;
  const opacity = interpolate(f, [10, 25], [0, 1]);
  return { opacity };
});
</script>

<style scoped>
.walkthrough-page {
  padding: 40px;
  background: #0a0a0a;
  min-height: 100vh;
  color: #fff;
}

.controls {
  display: flex;
  justify-content: center;
  gap: 15px;
  align-items: center;
  margin-bottom: 30px;
}

.controls button {
  padding: 12px 24px;
  background: #03abf8;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.2s;
}

.controls button:hover {
  background: #0288d1;
  transform: translateY(-2px);
}

.progress {
  font-family: monospace;
  color: #888;
  font-size: 0.9rem;
}

:deep(.loosemotion-composition) {
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.scene {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 80px;
}

/* Intro Scene */
.logo-container {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.logo-icon {
  font-size: 4rem;
  filter: drop-shadow(0 0 20px rgba(3, 171, 248, 0.5));
}

.logo-text {
  font-size: 3.5rem;
  font-weight: 700;
  background: linear-gradient(90deg, #03abf8, #00d4ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.tagline {
  font-size: 1.5rem;
  color: #b0b0b0;
  margin-bottom: 20px;
}

.location {
  font-size: 1.1rem;
  color: #888;
}

/* Hero Scene */
.headline {
  font-size: 3.5rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 20px;
  text-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
}

.subheadline {
  font-size: 2rem;
  color: #03abf8;
  font-weight: 300;
}

/* Services Scene */
.section-title {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 60px;
  color: #fff;
}

.service-cards {
  display: flex;
  gap: 40px;
  justify-content: center;
}

.service-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  width: 320px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.card-icon {
  font-size: 3rem;
  margin-bottom: 20px;
}

.card-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 15px;
  color: #03abf8;
}

.card-desc {
  font-size: 1rem;
  color: #b0b0b0;
  line-height: 1.6;
}

/* Clients Scene */
.clients-headline {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 15px;
}

.highlight {
  color: #03abf8;
  font-size: 4rem;
}

.clients-sub {
  font-size: 1.5rem;
  color: #888;
  margin-bottom: 50px;
}

.client-logos {
  display: flex;
  gap: 40px;
  justify-content: center;
  flex-wrap: wrap;
}

.logo-item {
  background: rgba(255, 255, 255, 0.1);
  padding: 20px 30px;
  border-radius: 12px;
  font-size: 1.2rem;
  font-weight: 600;
}

/* Testimonial Scene */
.quote-mark {
  font-size: 15rem;
  position: absolute;
  top: 50px;
  left: 100px;
  color: #03abf8;
  opacity: 0.3;
  font-family: Georgia, serif;
  line-height: 1;
}

.quote-text {
  font-size: 1.5rem;
  line-height: 1.8;
  max-width: 1000px;
  font-style: italic;
  color: #e0e0e0;
  position: relative;
  z-index: 1;
}

.quote-author {
  margin-top: 40px;
  font-size: 1.2rem;
  color: #03abf8;
}

/* Technologies Scene */
.tech-title {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 50px;
}

.tech-grid {
  display: flex;
  gap: 30px;
  justify-content: center;
  flex-wrap: wrap;
}

.tech-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.08);
  padding: 20px 30px;
  border-radius: 50px;
  font-size: 1.2rem;
  font-weight: 500;
}

.tech-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.tech-dot.net { background: #512bd4; }
.tech-dot.java { background: #ed8b00; }
.tech-dot.php { background: #777bb4; }
.tech-dot.python { background: #3776ab; }
.tech-dot.ai { background: #ff6b6b; }
.tech-dot.cloud { background: #00d4ff; }

/* Outro Scene */
.outro-text {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 20px;
  background: linear-gradient(90deg, #03abf8, #00d4ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.website {
  font-size: 1.5rem;
  color: #888;
  font-family: monospace;
}

.info {
  max-width: 800px;
  margin: 40px auto 0;
  padding: 30px;
  background: #1a1a1a;
  border-radius: 12px;
  text-align: center;
}

.info h3 {
  color: #03abf8;
  margin-bottom: 15px;
}

.info ul {
  list-style: none;
  padding: 0;
  margin-top: 20px;
}

.info li {
  padding: 8px 0;
  color: #888;
}
</style>
