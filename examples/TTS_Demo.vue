<template>
  <LoosemotionComposition
    :duration-in-frames="300"
    :fps="30"
    :width="1920"
    :height="1080"
  >
    <!-- Title sequence -->
    <LoosemotionSequence :from="0" :duration-in-frames="90">
      <div :style="titleStyle">
        <h1>Hello from Loosemotion!</h1>
        <p>Now with Text-to-Speech support</p>
      </div>
    </LoosemotionSequence>
    
    <!-- TTS Audio -->
    <LoosemotionTTS
      text="Hello! This is a demonstration of text to speech in Loosemotion videos. You can use ElevenLabs, OpenAI, or the free Web Speech API."
      :start-frame="30"
      provider="web"
      @ready="onTTSReady"
      @error="onTTSError"
    />
    
    <!-- Content sequence with second TTS -->
    <LoosemotionSequence :from="100" :duration-in-frames="150">
      <div :style="contentStyle">
        <h2>Features:</h2>
        <ul>
          <li>✅ Multiple TTS providers</li>
          <li>✅ Frame-accurate timing</li>
          <li>✅ Multiple voices</li>
          <li>✅ Easy integration</li>
        </ul>
      </div>
    </LoosemotionSequence>
    
    <!-- Second TTS -->
    <LoosemotionTTS
      text="You can add multiple speech segments throughout your video, perfectly synchronized with your animations."
      :start-frame="120"
      provider="web"
    />
    
  </LoosemotionComposition>
</template>

<script setup>
import { computed } from 'vue';
import { 
  LoosemotionComposition, 
  LoosemotionSequence, 
  LoosemotionTTS,
  useCurrentFrame,
  interpolate,
  spring 
} from 'loosemotion';

const frame = useCurrentFrame();

const titleStyle = computed(() => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  fontFamily: 'Arial, sans-serif',
  opacity: interpolate(frame.value, [0, 30], [0, 1]),
  transform: `scale(${spring(frame.value, 30)})`,
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white'
}));

const contentStyle = computed(() => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  fontFamily: 'Arial, sans-serif',
  opacity: interpolate(frame.value, [100, 130], [0, 1]),
  background: '#1a1a2e',
  color: 'white'
}));

const onTTSReady = (duration) => {
  console.log(`TTS ready! Duration: ${duration}s`);
};

const onTTSError = (error) => {
  console.error('TTS error:', error);
};
</script>

<style>
h1 {
  font-size: 72px;
  margin: 0;
}

p {
  font-size: 32px;
  opacity: 0.9;
}

h2 {
  font-size: 48px;
  margin-bottom: 40px;
}

ul {
  font-size: 32px;
  list-style: none;
  padding: 0;
}

li {
  margin: 20px 0;
}
</style>