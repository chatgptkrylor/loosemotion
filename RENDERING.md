# Loosemotion Video Rendering

This guide explains how to render your Loosemotion compositions to actual video files.

## How It Works

Loosemotion uses **Puppeteer** + **FFmpeg** to render videos:

1. **Puppeteer** launches a headless browser
2. Your Vue component renders in the browser
3. Each frame is captured as a PNG screenshot
4. **FFmpeg** stitches frames into a video file

```
Vue Component → Browser → Screenshots → FFmpeg → MP4
```

## Quick Start

### 1. Install FFmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

**Windows:**
```bash
choco install ffmpeg
```

Verify installation:
```bash
ffmpeg -version
```

### 2. Install Renderer Package

```bash
cd packages/renderer
npm install
npm run build
```

### 3. Render Your Video

```bash
# From project root
npx loosemotion-render examples/CybermaxWalkthrough.vue --output cybermax.mp4
```

## Render Options

### Resolution

```bash
# 1080p (default)
npx loosemotion-render video.vue --width 1920 --height 1080

# 4K
npx loosemotion-render video.vue --width 3840 --height 2160

# 720p
npx loosemotion-render video.vue --width 1280 --height 720
```

### Frame Rate

```bash
# 30fps (default)
npx loosemotion-render video.vue --fps 30

# 60fps for smooth animations
npx loosemotion-render video.vue --fps 60

# 24fps for cinematic look
npx loosemotion-render video.vue --fps 24
```

### Quality

```bash
# High quality (default, CRF 18)
npx loosemotion-render video.vue --quality 18

# Smaller file size
npx loosemotion-render video.vue --quality 23

# Maximum quality
npx loosemotion-render video.vue --quality 0
```

Lower CRF = higher quality, larger file size. Range: 0-51.

### Codecs

```bash
# H.264 (default, best compatibility)
npx loosemotion-render video.vue --codec h264

# VP9 (better for web)
npx loosemotion-render video.vue --codec vp9

# ProRes (professional editing)
npx loosemotion-render video.vue --codec prores
```

## Examples

### YouTube Video

```bash
npx loosemotion-render my-video.vue \
  --output youtube.mp4 \
  --width 1920 \
  --height 1080 \
  --fps 30 \
  --quality 18
```

### Instagram Reel

```bash
npx loosemotion-render my-video.vue \
  --output instagram.mp4 \
  --width 1080 \
  --height 1920 \
  --fps 30 \
  --quality 20
```

### Twitter/X

```bash
npx loosemotion-render my-video.vue \
  --output twitter.mp4 \
  --width 1280 \
  --height 720 \
  --fps 30 \
  --quality 18
```

## Troubleshooting

### FFmpeg Not Found

```
✗ FFmpeg not found
```

**Solution:** Install FFmpeg (see Quick Start above).

### Out of Memory

For long videos, you may run out of memory:

```bash
# Use smaller resolution
npx loosemotion-render video.vue --width 1280 --height 720

# Or increase Node memory
node --max-old-space-size=4096 $(which npx) loosemotion-render video.vue
```

### Slow Rendering

Rendering is CPU-intensive. Tips:

1. Use lower resolution for previews
2. Reduce frame count (shorter videos)
3. Close other applications
4. Use SSD for temp frames

### Debug Mode

If something isn't working, use headed mode to see the browser:

```bash
npx loosemotion-render video.vue --headed
```

## Performance Tips

### Faster Previews

```bash
# Low-res preview
npx loosemotion-render video.vue \
  --output preview.mp4 \
  --width 640 \
  --height 360 \
  --fps 15 \
  --quality 28
```

### Keep Frames

If you need to re-encode or debug:

```bash
npx loosemotion-render video.vue --keep-frames
```

Frames are saved in `.loosemotion/frames/`.

## Programmatic API

For custom workflows:

```typescript
import { render } from '@loosemotion/renderer';

async function createVideo() {
  const result = await render({
    input: './MyVideo.vue',
    output: './output.mp4',
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: 600,
    codec: 'h264',
    quality: 18,
    onProgress: (frame, total) => {
      const percent = Math.round((frame / total) * 100);
      console.log(`${percent}% complete`);
    }
  });

  console.log(`✓ Video created: ${result.outputPath}`);
  console.log(`  Size: ${(result.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Duration: ${result.duration}s`);
}

createVideo().catch(console.error);
```

## File Structure

```
loosemotion/
├── packages/
│   ├── core/           # Animation framework
│   └── renderer/       # Video rendering
│       ├── src/
│       │   ├── index.ts    # Render API
│       │   └── cli.ts      # CLI tool
│       └── package.json
└── examples/
    └── CybermaxWalkthrough.vue
```

## Next Steps

- Add audio tracks
- Create transition presets
- Build a GUI editor

Happy rendering! 🎬
