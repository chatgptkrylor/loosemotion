import { ref, computed, onMounted, onUnmounted } from 'vue';
import type { VideoConfig } from './useFrame';
import { useVideoConfig } from './useFrame';

export interface TTSOptions {
  /** Text to speak */
  text: string;
  /** Voice ID (provider-specific) */
  voice?: string;
  /** Speech rate (0.5 to 2.0) */
  rate?: number;
  /** Pitch (-20 to 20) */
  pitch?: number;
  /** Volume (0 to 1) */
  volume?: number;
  /** Start frame */
  startFrame?: number;
  /** Provider: 'web', 'elevenlabs', 'openai', or custom */
  provider?: 'web' | 'elevenlabs' | 'openai' | string;
  /** Provider-specific options */
  providerOptions?: Record<string, any>;
}

export interface TTSState {
  isPlaying: boolean;
  isReady: boolean;
  duration: number;
  audioUrl: string | null;
  error: Error | null;
}

// Global audio cache to avoid regenerating same TTS
const audioCache = new Map<string, { url: string; duration: number }>();

/**
 * Composable for Text-to-Speech in Loosemotion
 * 
 * Usage:
 * ```vue
 * <script setup>
 * const { speak, state, audioElement } = useTTS({
 *   text: 'Hello World',
 *   startFrame: 30,
 *   provider: 'web'
 * });
 * </script>
 * ```
 */
export function useTTS(options: TTSOptions) {
  const videoConfig = useVideoConfig();
  const state = ref<TTSState>({
    isPlaying: false,
    isReady: false,
    duration: 0,
    audioUrl: null,
    error: null
  });
  
  const audioElement = ref<HTMLAudioElement | null>(null);
  let objectUrl: string | null = null;

  /**
   * Generate speech using Web Speech API (free, browser-native)
   */
  const generateWebSpeech = async (): Promise<{ url: string; duration: number }> => {
    return new Promise((resolve, reject) => {
      if (!window.speechSynthesis) {
        reject(new Error('Web Speech API not supported'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(options.text);
      utterance.voice = selectVoice(options.voice);
      utterance.rate = options.rate ?? 1;
      utterance.pitch = options.pitch ?? 1;
      utterance.volume = options.volume ?? 1;

      // Estimate duration (rough approximation)
      const wordCount = options.text.split(/\s+/).length;
      const estimatedDuration = (wordCount / 150) * 60; // ~150 WPM

      // Create a blob URL from the utterance
      // Note: Web Speech API doesn't provide audio data directly
      // We use a data URI as a placeholder and rely on timing
      const dataUrl = `data:audio/wav;base64,${generateSilentWav(estimatedDuration)}`;
      
      resolve({
        url: dataUrl,
        duration: estimatedDuration
      });
    });
  };

  /**
   * Generate speech using ElevenLabs API
   */
  const generateElevenLabs = async (): Promise<{ url: string; duration: number }> => {
    const apiKey = options.providerOptions?.apiKey || process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      throw new Error('ElevenLabs API key required');
    }

    const voiceId = options.voice || '21m00Tcm4TlvDq8ikWAM'; // Default voice
    
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      body: JSON.stringify({
        text: options.text,
        model_id: options.providerOptions?.model || 'eleven_monolingual_v1',
        voice_settings: {
          stability: options.providerOptions?.stability ?? 0.5,
          similarity_boost: options.providerOptions?.similarityBoost ?? 0.5
        }
      })
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    
    // Get actual duration from audio
    const audio = new Audio(url);
    await new Promise<void>((resolve) => {
      audio.onloadedmetadata = () => resolve();
    });

    return { url, duration: audio.duration };
  };

  /**
   * Generate speech using OpenAI TTS API
   */
  const generateOpenAI = async (): Promise<{ url: string; duration: number }> => {
    const apiKey = options.providerOptions?.apiKey || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OpenAI API key required');
    }

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.providerOptions?.model || 'tts-1',
        input: options.text,
        voice: options.voice || 'alloy',
        response_format: 'mp3',
        speed: options.rate ?? 1
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    
    const audio = new Audio(url);
    await new Promise<void>((resolve) => {
      audio.onloadedmetadata = () => resolve();
    });

    return { url, duration: audio.duration };
  };

  /**
   * Select voice for Web Speech API
   */
  const selectVoice = (voiceName?: string): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis?.getVoices() || [];
    if (!voiceName) return voices[0] || null;
    
    return voices.find(v => 
      v.name.toLowerCase().includes(voiceName.toLowerCase())
    ) || voices[0] || null;
  };

  /**
   * Generate a silent WAV file for timing (Web Speech fallback)
   */
  const generateSilentWav = (durationSeconds: number): string => {
    // Simple silent WAV - in real implementation, this would be replaced
    // with actual audio recording or synthesis
    const sampleRate = 44100;
    const numSamples = Math.floor(sampleRate * durationSeconds);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    
    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    
    // Silent data (zeros)
    for (let i = 44; i < buffer.byteLength; i++) {
      view.setUint8(i, 0);
    }
    
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  /**
   * Generate TTS audio
   */
  const generate = async (): Promise<void> => {
    const cacheKey = `${options.provider}:${options.voice}:${options.text}`;
    
    // Check cache
    if (audioCache.has(cacheKey)) {
      const cached = audioCache.get(cacheKey)!;
      state.value.audioUrl = cached.url;
      state.value.duration = cached.duration;
      state.value.isReady = true;
      return;
    }

    try {
      state.value.isReady = false;
      state.value.error = null;

      let result: { url: string; duration: number };
      
      switch (options.provider) {
        case 'elevenlabs':
          result = await generateElevenLabs();
          break;
        case 'openai':
          result = await generateOpenAI();
          break;
        case 'web':
        default:
          result = await generateWebSpeech();
          break;
      }

      // Cache result
      audioCache.set(cacheKey, result);
      
      state.value.audioUrl = result.url;
      state.value.duration = result.duration;
      state.value.isReady = true;
      objectUrl = result.url;
    } catch (err) {
      state.value.error = err as Error;
      throw err;
    }
  };

  /**
   * Play audio at specific frame
   */
  const playAtFrame = (currentFrame: number): void => {
    if (!state.value.audioUrl || !audioElement.value) return;
    
    const startFrame = options.startFrame ?? 0;
    const fps = videoConfig.value?.fps ?? 30;
    
    if (currentFrame === startFrame) {
      audioElement.value.currentTime = 0;
      audioElement.value.play();
      state.value.isPlaying = true;
    }
  };

  /**
   * Stop playback
   */
  const stop = (): void => {
    if (audioElement.value) {
      audioElement.value.pause();
      audioElement.value.currentTime = 0;
      state.value.isPlaying = false;
    }
  };

  /**
   * Get duration in frames
   */
  const durationInFrames = computed(() => {
    const fps = videoConfig.value?.fps ?? 30;
    return Math.ceil(state.value.duration * fps);
  });

  // Cleanup on unmount
  onUnmounted(() => {
    stop();
    if (objectUrl && !objectUrl.startsWith('data:')) {
      URL.revokeObjectURL(objectUrl);
    }
  });

  return {
    generate,
    playAtFrame,
    stop,
    state,
    audioElement,
    durationInFrames,
    // For template ref binding
    bindAudio: (el: HTMLAudioElement) => {
      audioElement.value = el;
    }
  };
}

export type { TTSOptions, TTSState };
export default useTTS;
