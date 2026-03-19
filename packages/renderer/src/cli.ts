#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { render, checkFFmpeg, RenderOptions } from './index';

const program = new Command();

program
  .name('loosemotion-render')
  .description('Render Loosemotion compositions to video')
  .version('0.1.0');

program
  .command('render')
  .description('Render a Vue component to MP4 video')
  .argument('<input>', 'Path to Vue component file (.vue)')
  .option('-o, --output <file>', 'Output video file', 'output.mp4')
  .option('-w, --width <number>', 'Video width in pixels', '1920')
  .option('-h, --height <number>', 'Video height in pixels', '1080')
  .option('-f, --fps <number>', 'Frames per second', '30')
  .option('-d, --duration <frames>', 'Duration in frames (auto-detected if not specified)')
  .option('-c, --codec <codec>', 'Video codec (h264, vp9, prores)', 'h264')
  .option('-q, --quality <number>', 'Video quality (CRF 0-51, lower is better)', '18')
  .option('--keep-frames', 'Keep temporary frame files after rendering', false)
  .option('--headed', 'Show browser window (for debugging)', false)
  .action(async (input, options) => {
    try {
      // Check FFmpeg
      const hasFFmpeg = await checkFFmpeg();
      if (!hasFFmpeg) {
        console.error(chalk.red('✗ FFmpeg not found'));
        console.log(chalk.yellow('Please install FFmpeg:'));
        console.log('  Ubuntu/Debian: sudo apt-get install ffmpeg');
        console.log('  macOS: brew install ffmpeg');
        console.log('  Windows: choco install ffmpeg');
        process.exit(1);
      }

      // Resolve paths
      const inputPath = path.resolve(input);
      const outputPath = path.resolve(options.output);

      console.log(chalk.blue('🎬 Loosemotion Renderer'));
      console.log(chalk.gray(`Input:  ${inputPath}`));
      console.log(chalk.gray(`Output: ${outputPath}`));
      console.log();

      // Build render options
      const renderOptions: RenderOptions = {
        input: inputPath,
        output: outputPath,
        width: parseInt(options.width),
        height: parseInt(options.height),
        fps: parseInt(options.fps),
        durationInFrames: options.duration ? parseInt(options.duration) : undefined,
        codec: options.codec as 'h264' | 'vp9' | 'prores',
        quality: parseInt(options.quality),
        headless: !options.headed,
        keepFrames: options.keepFrames,
        onProgress: (frame, total) => {
          const percent = Math.round((frame / total) * 100);
          process.stdout.write(`\r${chalk.gray(`Progress: ${percent}% (${frame}/${total} frames)`)}`);
        }
      };

      // Render
      const startTime = Date.now();
      const result = await render(renderOptions);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);

      console.log();
      console.log();
      console.log(chalk.green('✓ Render complete!'));
      console.log(chalk.gray(`  File:     ${result.outputPath}`));
      console.log(chalk.gray(`  Duration: ${result.duration.toFixed(2)}s`));
      console.log(chalk.gray(`  Size:     ${formatBytes(result.size)}`));
      console.log(chalk.gray(`  Frames:   ${result.framesRendered}`));
      console.log(chalk.gray(`  Time:     ${duration}s`));

    } catch (error) {
      console.error();
      console.error(chalk.red(`✗ Render failed: ${error}`));
      process.exit(1);
    }
  });

program
  .command('check')
  .description('Check if FFmpeg is installed')
  .action(async () => {
    const hasFFmpeg = await checkFFmpeg();
    if (hasFFmpeg) {
      console.log(chalk.green('✓ FFmpeg is installed'));
    } else {
      console.log(chalk.red('✗ FFmpeg not found'));
      console.log(chalk.yellow('Please install FFmpeg to render videos'));
    }
  });

// Helper function
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

program.parse();
