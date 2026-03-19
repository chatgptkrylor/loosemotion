import puppeteer, { Browser, Page } from 'puppeteer';
import fs from 'fs-extra';
import path from 'path';
import { spawn } from 'child_process';
import { createServer, ViteDevServer } from 'vite';
import chalk from 'chalk';
import ora from 'ora';

export interface RenderOptions {
  /** Path to the Vue component file */
  input: string;
  /** Output video file path */
  output: string;
  /** Video width */
  width?: number;
  /** Video height */
  height?: number;
  /** Frames per second */
  fps?: number;
  /** Duration in frames */
  durationInFrames?: number;
  /** Video codec */
  codec?: 'h264' | 'vp9' | 'prores';
  /** Video quality (CRF for h264, 0-51) */
  quality?: number;
  /** Temporary directory for frames */
  tempDir?: string;
  /** Keep temporary frames after rendering */
  keepFrames?: boolean;
  /** Show browser window (for debugging) */
  headless?: boolean;
  /** Callback for progress updates */
  onProgress?: (frame: number, total: number) => void;
  /** Audio tracks to mix into video */
  audioTracks?: AudioTrack[];
  /** Enable audio capture from browser (experimental) */
  captureAudio?: boolean;
}

export interface AudioTrack {
  /** Path to audio file */
  path: string;
  /** Start time in seconds */
  startTime?: number;
  /** Volume (0-1) */
  volume?: number;
  /** Fade in duration in seconds */
  fadeIn?: number;
  /** Fade out duration in seconds */
  fadeOut?: number;
}

export interface RenderResult {
  /** Path to output video */
  outputPath: string;
  /** Duration in seconds */
  duration: number;
  /** File size in bytes */
  size: number;
  /** Number of frames rendered */
  framesRendered: number;
}

/**
 * Render a Loosemotion composition to video
 */
export async function render(options: RenderOptions): Promise<RenderResult> {
  const {
    input,
    output,
    width = 1920,
    height = 1080,
    fps = 30,
    durationInFrames,
    codec = 'h264',
    quality = 18,
    tempDir = path.join(process.cwd(), '.loosemotion', 'frames'),
    keepFrames = false,
    headless = true,
    onProgress
  } = options;

  const spinner = ora('Starting render...').start();
  let server: ViteDevServer | null = null;
  let browser: Browser | null = null;

  try {
    // Validate input
    if (!await fs.pathExists(input)) {
      throw new Error(`Input file not found: ${input}`);
    }

    // Create temp directory
    await fs.ensureDir(tempDir);
    await fs.emptyDir(tempDir);

    // Start Vite dev server
    spinner.text = 'Starting dev server...';
    server = await createServer({
      root: path.dirname(input),
      server: { port: 0 }, // Random port
      logLevel: 'silent'
    });
    await server.listen();
    const port = server.config.server.port;

    // Launch Puppeteer
    spinner.text = 'Launching browser...';
    browser = await puppeteer.launch({
      headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    
    // Set viewport
    await page.setViewport({ width, height });

    // Create render HTML
    const componentName = path.basename(input, '.vue');
    const renderHtml = createRenderHtml(componentName, port!, fps, width, height);
    
    // Load page
    spinner.text = 'Loading composition...';
    await page.goto(`data:text/html,${encodeURIComponent(renderHtml)}`, {
      waitUntil: 'networkidle0'
    });

    // Get actual duration from composition
    const actualDuration = durationInFrames || await page.evaluate(() => {
      return (window as any).__loosemotion_duration || 300;
    });

    spinner.text = `Rendering ${actualDuration} frames...`;

    // Render each frame
    for (let frame = 0; frame < actualDuration; frame++) {
      // Set current frame
      await page.evaluate((f) => {
        (window as any).__loosemotion_setFrame?.(f);
      }, frame);

      // Wait for rendering
      await page.waitForFunction(() => {
        return (window as any).__loosemotion_ready === true;
      }, { timeout: 5000 });

      // Screenshot
      const framePath = path.join(tempDir, `frame-${String(frame).padStart(6, '0')}.png`);
      await page.screenshot({
        path: framePath,
        type: 'png'
      });

      onProgress?.(frame + 1, actualDuration);
      
      if (frame % 30 === 0) {
        spinner.text = `Rendering frame ${frame + 1}/${actualDuration} (${Math.round((frame + 1) / actualDuration * 100)}%)`;
      }
    }

    // Encode video with FFmpeg
    spinner.text = 'Encoding video with FFmpeg...';
    
    // Collect audio tracks (from TTS components or provided tracks)
    const audioTracks: AudioTrack[] = options.audioTracks || [];
    
    // Try to extract audio from browser if captureAudio is enabled
    if (options.captureAudio) {
      spinner.text = 'Capturing audio...';
      // Note: Full browser audio capture requires more complex setup
      // This is a placeholder for future implementation
    }
    
    await encodeVideoWithAudio(tempDir, output, fps, codec, quality, audioTracks, actualDuration / fps);

    // Get file info
    const stats = await fs.stat(output);

    // Cleanup
    if (!keepFrames) {
      await fs.remove(tempDir);
    }

    spinner.succeed(chalk.green(`✓ Render complete: ${output}`));

    return {
      outputPath: output,
      duration: actualDuration / fps,
      size: stats.size,
      framesRendered: actualDuration
    };

  } catch (error) {
    spinner.fail(chalk.red(`✗ Render failed: ${error}`));
    throw error;
  } finally {
    await browser?.close();
    await server?.close();
  }
}

/**
 * Create HTML for rendering a Vue component
 */
function createRenderHtml(
  componentName: string,
  port: number,
  fps: number,
  width: number,
  height: number
): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Loosemotion Render</title>
  <script type="module">
    import { createApp, h } from 'http://localhost:${port}/@fs/${process.cwd()}/node_modules/vue/dist/vue.esm-browser.js';
    import Component from '/${componentName}.vue';
    
    let currentFrame = 0;
    let duration = 300;
    
    const app = createApp({
      setup() {
        return () => h(Component, {
          ref: (el) => {
            if (el) {
              // Get duration from composition
              duration = el.durationInFrames || 300;
              window.__loosemotion_duration = duration;
              
              // Expose frame setter
              window.__loosemotion_setFrame = (f) => {
                currentFrame = f;
                el.seek?.(f);
                window.__loosemotion_ready = false;
                requestAnimationFrame(() => {
                  window.__loosemotion_ready = true;
                });
              };
              
              window.__loosemotion_ready = true;
            }
          }
        });
      }
    });
    
    app.mount('#app');
  </script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      width: ${width}px; 
      height: ${height}px; 
      overflow: hidden;
      background: #000;
    }
    #app { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="app"></div>
</body>
</html>
  `.trim();
}

/**
 * Encode frames to video with optional audio tracks using FFmpeg
 */
function encodeVideoWithAudio(
  framesDir: string,
  outputPath: string,
  fps: number,
  codec: string,
  quality: number,
  audioTracks: AudioTrack[],
  durationSeconds: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    const hasAudio = audioTracks.length > 0;
    
    let args: string[];
    
    if (hasAudio) {
      // Build audio filter complex for mixing multiple tracks
      const filterComplex = audioTracks.map((track, i) => {
        const delay = Math.round((track.startTime || 0) * 1000); // ms
        const volume = track.volume ?? 1;
        const fadeIn = track.fadeIn ?? 0;
        const fadeOut = track.fadeOut ?? 0;
        
        let filters = [];
        if (delay > 0) filters.push(`adelay=${delay}|${delay}`);
        if (volume !== 1) filters.push(`volume=${volume}`);
        if (fadeIn > 0) filters.push(`afade=t=in:ss=0:d=${fadeIn}`);
        if (fadeOut > 0) {
          const fadeOutStart = durationSeconds - fadeOut;
          filters.push(`afade=t=out:st=${fadeOutStart}:d=${fadeOut}`);
        }
        
        return `[${i}:a]${filters.join(',')}[a${i}]`;
      }).join(';');
      
      const mixInput = audioTracks.map((_, i) => `[a${i}]`).join('');
      const amixFilter = `${mixInput}amix=inputs=${audioTracks.length}:duration=longest[aout]`;
      
      args = [
        '-y',
        '-framerate', String(fps),
        '-i', path.join(framesDir, 'frame-%06d.png'),
        ...audioTracks.flatMap((t, i) => ['-i', t.path]),
        '-filter_complex', `${filterComplex};${amixFilter}`,
        '-map', '0:v',
        '-map', '[aout]',
        '-c:v',
        codec === 'h264' ? 'libx264' :
        codec === 'vp9' ? 'libvpx-vp9' :
        'prores_ks',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-pix_fmt', 'yuv420p',
        '-shortest',
        ...(codec === 'h264' ? ['-crf', String(quality)] : []),
        ...(codec === 'prores' ? ['-profile:v', '3'] : []),
        '-movflags', '+faststart',
        outputPath
      ];
    } else {
      // No audio - video only
      args = [
        '-y',
        '-framerate', String(fps),
        '-i', path.join(framesDir, 'frame-%06d.png'),
        '-c:v',
        codec === 'h264' ? 'libx264' :
        codec === 'vp9' ? 'libvpx-vp9' :
        'prores_ks',
        '-pix_fmt', 'yuv420p',
        ...(codec === 'h264' ? ['-crf', String(quality)] : []),
        ...(codec === 'prores' ? ['-profile:v', '3'] : []),
        '-movflags', '+faststart',
        outputPath
      ];
    }

    const ffmpeg = spawn('ffmpeg', args);
    
    let stderr = '';
    ffmpeg.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}: ${stderr}`));
      }
    });

    ffmpeg.on('error', (err) => {
      reject(new Error(`Failed to start FFmpeg: ${err.message}`));
    });
  });
}

/**
 * Encode frames to video using FFmpeg (legacy - no audio)
 * @deprecated Use encodeVideoWithAudio instead
 */
function encodeVideo(
  framesDir: string,
  outputPath: string,
  fps: number,
  codec: string,
  quality: number
): Promise<void> {
  return encodeVideoWithAudio(framesDir, outputPath, fps, codec, quality, [], 0);
}

/**
 * Check if FFmpeg is installed
 */
export async function checkFFmpeg(): Promise<boolean> {
  return new Promise((resolve) => {
    const ffmpeg = spawn('ffmpeg', ['-version']);
    ffmpeg.on('error', () => resolve(false));
    ffmpeg.on('close', (code) => resolve(code === 0));
  });
}

export type { AudioTrack };

export default render;
