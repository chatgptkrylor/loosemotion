const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const path = require('path');
const { spawn } = require('child_process');

const HTML_FILE = path.resolve(__dirname, 'cybermax-render.html');
const OUTPUT_VIDEO = path.resolve(__dirname, 'cybermax-walkthrough.mp4');
const TEMP_DIR = path.resolve(__dirname, '.frames');
const FPS = 30;
const WIDTH = 1280;
const HEIGHT = 720;

async function render() {
    console.log('🎬 Loosemotion Video Renderer');
    console.log('Rendering Cybermax Solutions Walkthrough...\n');
    
    // Create temp directory
    await fs.ensureDir(TEMP_DIR);
    await fs.emptyDir(TEMP_DIR);
    
    // Launch browser
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT });
    
    // Load HTML file
    console.log('Loading animation...');
    await page.goto('file://' + HTML_FILE, { waitUntil: 'networkidle0' });
    
    // Get total frames
    const totalFrames = await page.evaluate(() => window.getTotalFrames());
    console.log(`Total frames: ${totalFrames} (${(totalFrames/FPS).toFixed(1)} seconds)\n`);
    
    // Capture frames
    console.log('Capturing frames...');
    for (let frame = 0; frame < totalFrames; frame++) {
        // Set frame
        await page.evaluate((f) => window.setFrame(f), frame);
        
        // Wait a bit for rendering
        await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
        
        // Screenshot
        const framePath = path.join(TEMP_DIR, `frame-${String(frame).padStart(6, '0')}.png`);
        await page.screenshot({ path: framePath });
        
        // Progress
        if (frame % 30 === 0 || frame === totalFrames - 1) {
            const percent = Math.round(((frame + 1) / totalFrames) * 100);
            process.stdout.write(`\rProgress: ${percent}% (${frame + 1}/${totalFrames} frames)`);
        }
    }
    
    console.log('\n\nEncoding video with FFmpeg...');
    await browser.close();
    
    // Encode video
    await encodeVideo();
    
    // Cleanup
    await fs.remove(TEMP_DIR);
    
    // Get file size
    const stats = await fs.stat(OUTPUT_VIDEO);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
    
    console.log('\n✅ Render complete!');
    console.log(`📁 Output: ${OUTPUT_VIDEO}`);
    console.log(`📊 Size: ${sizeMB} MB`);
    console.log(`⏱️  Duration: ${(totalFrames/FPS).toFixed(1)} seconds`);
}

function encodeVideo() {
    return new Promise((resolve, reject) => {
        const args = [
            '-y',
            '-framerate', String(FPS),
            '-i', path.join(TEMP_DIR, 'frame-%06d.png'),
            '-c:v', 'libx264',
            '-pix_fmt', 'yuv420p',
            '-crf', '23',
            '-preset', 'fast',
            '-movflags', '+faststart',
            OUTPUT_VIDEO
        ];
        
        const ffmpeg = spawn('ffmpeg', args);
        
        ffmpeg.stderr.on('data', (data) => {
            // Suppress FFmpeg output
        });
        
        ffmpeg.on('close', (code) => {
            if (code === 0) resolve();
            else reject(new Error(`FFmpeg exited with code ${code}`));
        });
        
        ffmpeg.on('error', reject);
    });
}

render().catch(err => {
    console.error('\n❌ Render failed:', err.message);
    process.exit(1);
});
