# Loosemotion Architecture

## Core Concepts

### Frame-Based Animation Framework for Vue.js

Loosemotion is a **Vue 3 framework for programmatic video creation**. It enables developers to create videos using code instead of traditional timeline-based editing tools.

## Key Architectural Decisions

### 1. Frame-Based Rendering

Everything in Loosemotion is based on **frame numbers**, not time:

- **Frame**: A single image in the video sequence (typically 1/30th or 1/60th of a second)
- **Composition**: A complete video scene with defined duration, dimensions, and frame rate
- **Sequence**: A segment within a composition with its own timeline offset

This approach provides:
- **Precision**: Frame-perfect animations
- **Determinism**: Same code always produces same output
- **Testability**: Easy to verify specific frames

### 2. Vue 3 Reactivity System

Unlike React-based solutions that re-render entire component trees:

```
React Approach:
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Frame 0     │────▶│ Re-render   │────▶│ Frame 1     │
│             │     │ entire tree │     │             │
└─────────────┘     └─────────────┘     └─────────────┘

Loosemotion (Vue) Approach:
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│ Frame 0     │────▶│ Update only     │────▶│ Frame 1     │
│             │     │ changed values  │     │             │
└─────────────┘     └─────────────────┘     └─────────────┘
```

**Benefits:**
- No VDOM diffing overhead
- Only computed styles recalculate
- Better performance for high-frequency updates (30-60fps)

### 3. Provide/Inject for State Management

```typescript
// Frame state is provided at composition level
const frameKey: InjectionKey<Ref<number>> = Symbol('loosemotion:frame');

// Child sequences inject and can provide relative frames
const parentFrame = inject(frameKey);
const relativeFrame = computed(() => parentFrame.value - props.from);
provide(frameKey, relativeFrame); // For nested sequences
```

This creates a **frame propagation chain** where each sequence layer can offset the frame for its children.

## Component Architecture

### LoosemotionComposition

**Responsibilities:**
- Define video dimensions and duration
- Manage animation loop (`requestAnimationFrame`)
- Provide frame state to children
- Handle play/pause/seek controls

**Key Implementation:**
```typescript
// Animation loop using @vueuse/core
const { pause, resume } = useRafFn(() => {
  if (currentFrame.value >= props.durationInFrames - 1) {
    if (props.loop) currentFrame.value = 0;
    else isPlaying.value = false;
  } else {
    currentFrame.value++;
  }
}, { immediate: false });
```

### LoosemotionSequence

**Responsibilities:**
- Calculate visibility based on frame range
- Provide relative frame to children
- Support layout modes (absolute-fill, none)

**Key Implementation:**
```typescript
const isVisible = computed(() => {
  const frame = parentFrame.value;
  return frame >= props.from && frame < endFrame.value;
});

const relativeFrame = computed(() => 
  parentFrame.value - props.from
);
```

## Animation Utilities

### interpolate()

Maps values from one range to another with easing.

**Algorithm:**
1. Calculate progress: `(input - inputMin) / (inputMax - inputMin)`
2. Apply easing function to progress
3. Map to output range: `outputMin + (outputMax - outputMin) * easedProgress`

**Easing Functions:**
- Linear, easeIn, easeOut, easeInOut
- Bounce physics

### spring()

Physics-based spring animation using harmonic oscillator equations.

**Algorithm:**
- Underdamped (ζ < 1): Oscillates with decaying amplitude
- Critically damped (ζ = 1): Fastest non-oscillating return
- Overdamped (ζ > 1): Slow return without oscillation

**Configuration:**
- `stiffness` (k): Spring constant
- `damping` (c): Damping coefficient  
- `mass` (m): Mass of object

```
ω₀ = √(k/m)          // Natural frequency
ζ = c / (2√(km))     // Damping ratio
```

## Rendering Pipeline (Future)

### Current: Preview Mode
- Real-time browser rendering
- Uses `requestAnimationFrame`
- For development and testing

### Future: Video Export
1. **Puppeteer Capture**
   - Headless browser renders each frame
   - Screenshots saved as PNG sequence
   
2. **FFmpeg Encoding**
   ```bash
   ffmpeg -framerate 30 -i frame-%06d.png -c:v libx264 output.mp4
   ```

3. **Output Formats**
   - MP4 (H.264)
   - WebM (VP9)
   - GIF (for short clips)

## Project Structure

```
loosemotion/
├── packages/core/           # Core framework
│   ├── src/
│   │   ├── components/      # Vue components
│   │   │   ├── LoosemotionComposition.vue
│   │   │   └── LoosemotionSequence.vue
│   │   ├── composables/     # Vue composables
│   │   │   └── useFrame.ts
│   │   └── utils/           # Animation utilities
│   │       ├── interpolate.ts
│   │       └── spring.ts
│   └── package.json
├── examples/                # Demo projects
│   └── Demo.vue
└── README.md
```

## Comparison with Remotion

| Aspect | Remotion (React) | Loosemotion (Vue) |
|--------|------------------|-------------------|
| Framework | React | Vue 3 |
| State | React Context | Vue Provide/Inject |
| Reactivity | VDOM diffing | Fine-grained refs |
| Animation Loop | RAF directly | useRafFn from VueUse |
| Ecosystem | Mature (30k+ stars) | New/experimental |
| License | Special (commercial use restricted) | MIT |

## Design Principles

1. **Vue-idiomatic**: Uses Vue's reactivity system, not React patterns
2. **Type-safe**: Full TypeScript support
3. **Lightweight**: Minimal dependencies (@vueuse/core only)
4. **Composable**: Everything is a composable or component
5. **Extensible**: Easy to add custom animations and effects

## Future Enhancements

- [ ] Video rendering pipeline (Puppeteer + FFmpeg)
- [ ] Audio support (Web Audio API integration)
- [ ] Built-in transition components
- [ ] CLI tool for rendering
- [ ] Player UI controls
- [ ] Pre-built animation presets
- [ ] 3D support (Three.js integration)

## License

MIT — Free to use, modify, distribute, and sell.
