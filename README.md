# Loosemotion 🎬

> Create videos programmatically with Vue.js — frame-based animation framework

## What is Loosemotion?

A **Vue 3 framework for programmatic video creation**. Define animations with code, render to video.

Inspired by the concept of timeline-based video editing, but built from the ground up for Vue's reactivity system.

## Philosophy

**"Motion, loosened from constraints"**

- No timeline GUI — everything is code
- Frame-perfect animations
- Vue's fine-grained reactivity (no unnecessary re-renders)
- Spring physics and easing functions built-in
- MIT licensed — use it however you want

## Quick Start

```bash
npm install loosemotion
```

### Create Your First Video

```vue
<template>
  <LoosemotionComposition
    :duration-in-frames="300"
    :fps="30"
    :width="1920"
    :height="1080"
  >
    <LoosemotionSequence :from="0" :duration-in-frames="60">
      <div :style="titleStyle">Hello World!</div>
    </LoosemotionSequence>
  </LoosemotionComposition>
</template>

<script setup>
import { computed } from 'vue';
import { 
  LoosemotionComposition, 
  LoosemotionSequence,
  useCurrentFrame,
  interpolate,
  spring 
} from 'loosemotion';

const frame = useCurrentFrame();

const titleStyle = computed(() => ({
  opacity: interpolate(frame.value, [0, 30], [0, 1]),
  transform: `scale(${spring(frame.value, 30)})`
}));
</script>
```

### Render to MP4

```bash
# Install FFmpeg first
# macOS: brew install ffmpeg
# Ubuntu: sudo apt-get install ffmpeg

# Render your video
npx loosemotion-render MyVideo.vue --output video.mp4
```

## Core Concepts

### Frame-Based Everything

Animations are defined by **frame numbers**, not time:

```ts
// Fade in over 30 frames
const opacity = interpolate(frame.value, [0, 30], [0, 1]);

// Spring scale animation
const scale = spring(frame.value, 30, { stiffness: 200 });
```

### Compositions

A composition is a video scene with fixed dimensions and duration:

```vue
<LoosemotionComposition
  :duration-in-frames="300"   // 10 seconds at 30fps
  :fps="30"
  :width="1920"
  :height="1080"
/>
```

### Sequences

Timeline segments that manage visibility and frame offsets:

```vue
<!-- Appears at frame 0, lasts 60 frames -->
<LoosemotionSequence :from="0" :duration-in-frames="60">
  <TitleCard />
</LoosemotionSequence>

<!-- Appears at frame 30, overlaps with previous -->
<LoosemotionSequence :from="30" :duration-in-frames="90">
  <Content />
</LoosemotionSequence>
```

### Animation Utilities

#### `interpolate()` — Value Mapping

Map a value from one range to another:

```ts
const opacity = interpolate(
  frame.value,           // Current: 15
  [0, 30],              // Input range
  [0, 1],               // Output range
  { easing: Easing.easeOut }
); // Returns: 0.5
```

**Easing functions:**
- `Easing.linear`
- `Easing.easeIn` / `Easing.easeOut` / `Easing.easeInOut`
- `Easing.bounce`

#### `spring()` — Physics Animation

Natural spring physics for organic motion:

```ts
const scale = spring(frame.value, 30, {
  stiffness: 200,
  damping: 15,
  mass: 1
});

// Or use presets
const scale = spring(frame.value, 30, SpringPresets.wobbly);
```

**Presets:** `default`, `gentle`, `wobbly`, `stiff`, `slow`, `fast`

## API Reference

### Components

#### `<LoosemotionComposition>`

Main video container.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `durationInFrames` | number | required | Total frames |
| `fps` | number | 30 | Frames per second |
| `width` | number | 1920 | Video width |
| `height` | number | 1080 | Video height |
| `autoPlay` | boolean | false | Auto-start playback |
| `loop` | boolean | false | Loop on complete |

**Events:**
- `@frame` — Emitted each frame
- `@complete` — Emitted when finished

**Methods:**
- `play()`, `pause()`, `seek(frame)`

#### `<LoosemotionSequence>`

Timeline segment.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `from` | number | required | Start frame |
| `durationInFrames` | number | required | Duration |
| `name` | string | '' | Debug name |
| `layout` | string | 'none' | 'absolute-fill' or 'none' |

### Composables

#### `useCurrentFrame()`

Get current frame number (read-only).

```ts
const frame = useCurrentFrame(); // Ref<number>
```

#### `useVideoConfig()`

Get video configuration.

```ts
const config = useVideoConfig();
// { width, height, fps, durationInFrames }
```

## Project Structure

```
loosemotion/
├── packages/
│   └── core/
│       ├── src/
│       │   ├── components/
│       │   │   ├── LoosemotionComposition.vue
│       │   │   └── LoosemotionSequence.vue
│       │   ├── composables/
│       │   │   └── useFrame.ts
│       │   ├── utils/
│       │   │   ├── interpolate.ts
│       │   │   └── spring.ts
│       │   └── index.ts
│       └── package.json
├── examples/
│   └── Demo.vue
└── README.md
```

## How It Works

### Vue Reactivity Advantage

Unlike React-based solutions that re-render the entire component tree on every frame:

1. **Frame counter** increments via `requestAnimationFrame`
2. **Computed styles** update only changed values
3. **No VDOM diffing** for animation frames
4. **Efficient** — only animated properties recalculate

### Frame Loop

```
┌─────────────────┐
│   Frame 0       │
│   Compute styles│
│   Render DOM    │
└────────┬────────┘
         │ requestAnimationFrame
         ▼
┌─────────────────┐
│   Frame 1       │
│   Compute styles│
│   Render DOM    │
└────────┬────────┘
         │ ...
```

## Roadmap

- [x] Core animation system
- [x] Composition and Sequence components
- [x] Interpolate and spring utilities
- [x] Video rendering pipeline (Puppeteer + FFmpeg)
- [ ] Audio support
- [ ] Player controls UI
- [x] CLI for rendering
- [ ] Pre-built transition components

## Video Rendering

Loosemotion can render your compositions to actual video files (MP4, WebM, ProRes).

### Prerequisites

**FFmpeg** is required for video encoding:

```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Windows
choco install ffmpeg
```

### CLI Usage

```bash
# Basic render
npx loosemotion-render MyVideo.vue

# With options
npx loosemotion-render MyVideo.vue \
  --output video.mp4 \
  --width 1920 \
  --height 1080 \
  --fps 30 \
  --quality 18

# Available options
npx loosemotion-render --help
```

### CLI Options

| Option | Default | Description |
|--------|---------|-------------|
| `-o, --output` | `output.mp4` | Output file path |
| `-w, --width` | `1920` | Video width |
| `-h, --height` | `1080` | Video height |
| `-f, --fps` | `30` | Frames per second |
| `-d, --duration` | auto | Duration in frames |
| `-c, --codec` | `h264` | Video codec (h264/vp9/prores) |
| `-q, --quality` | `18` | Quality (CRF 0-51, lower=better) |
| `--keep-frames` | false | Keep frame files after render |
| `--headed` | false | Show browser (debug mode) |

### Programmatic Usage

```typescript
import { render } from '@loosemotion/renderer';

const result = await render({
  input: './MyVideo.vue',
  output: './video.mp4',
  width: 1920,
  height: 1080,
  fps: 30,
  codec: 'h264',
  quality: 18,
  onProgress: (frame, total) => {
    console.log(`Progress: ${frame}/${total}`);
  }
});

console.log(`Video saved: ${result.outputPath}`);
console.log(`Duration: ${result.duration}s`);
console.log(`Size: ${result.size} bytes`);
```

## Demo

See `examples/Demo.vue` for a complete working example with:
- Multi-sequence composition
- Gradient backgrounds
- Interpolated animations
- Spring physics

## License

MIT License — use it, modify it, sell it, whatever. Just keep the license file.

```
Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

## Contributing

This is an independent project built for Vue.js developers who want frame-based video creation.

PRs welcome! 🎬
