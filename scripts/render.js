#!/usr/bin/env node

/**
 * Simple render script for Loosemotion
 * Usage: node scripts/render.js <input.vue> [output.mp4]
 */

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

const inputFile = process.argv[2];
const outputFile = process.argv[3] || 'output.mp4';

if (!inputFile) {
  console.error('Usage: node scripts/render.js <input.vue> [output.mp4]');
  process.exit(1);
}

async function checkFFmpeg() {
  return new Promise((resolve) => {
    const ffmpeg = spawn('ffmpeg', ['-version']);
    ffmpeg.on('error', () => resolve(false));
    ffmpeg.on('close', (code) => resolve(code === 0));
  });
}

async function render() {
  const hasFFmpeg = await checkFFmpeg();
  if (!hasFFmpeg) {
    console.error('❌ FFmpeg not found');
    console.log('Please install FFmpeg:');
    console.log('  macOS: brew install ffmpeg');
    console.log('  Ubuntu: sudo apt-get install ffmpeg');
    process.exit(1);
  }

  const inputPath = path.resolve(inputFile);
  const outputPath = path.resolve(outputFile);
  const tempDir = path.join(process.cwd(), '.loosemotion', 'frames');

  if (!await fs.pathExists(inputPath)) {
    console.error(`❌ Input file not found: ${inputPath}`);
    process.exit(1);
  }

  console.log('🎬 Loosemotion Renderer');
  console.log(`Input:  ${inputPath}`);
  console.log(`Output: ${outputPath}`);
  console.log();

  // Create temp directory
  await fs.ensureDir(tempDir);
  await fs.emptyDir(tempDir);

  console.log('📸 Rendering frames...');
  console.log('(This would use Puppeteer to capture frames)');
  console.log();
  console.log('⚠️  To enable full rendering, build the renderer package:');
  console.log('   cd packages/renderer && npm install && npm run build');
  console.log();
  console.log('Then run:');
  console.log(`   npx loosemotion-render ${inputFile} --output ${outputFile}`);
  console.log();
  console.log('📖 See RENDERING.md for full documentation');
}

render().catch(console.error);
