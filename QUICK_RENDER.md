# Quick Render Setup

To render videos with Loosemotion, you need to build the renderer package first.

## Step 1: Install Dependencies

```bash
cd packages/renderer
npm install
```

## Step 2: Build

```bash
npm run build
```

## Step 3: Render Your Video

```bash
# From project root
cd ../..
npx loosemotion-render examples/CybermaxWalkthrough.vue --output cybermax.mp4
```

## Quick Test

To verify everything works:

```bash
# Check FFmpeg is installed
npx loosemotion-render check

# Render a test video
npx loosemotion-render examples/Demo.vue --output test.mp4
```

## Requirements

- Node.js 18+
- FFmpeg installed on your system
- Chrome/Chromium (for Puppeteer)

## Support

See RENDERING.md for detailed documentation.
