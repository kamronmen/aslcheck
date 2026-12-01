const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ffmpegPath = 'C:\\Users\\KAMRON\\AppData\\Local\\CapCut\\Apps\\9.6.0.4097\\ffmpeg.exe';
const assetsDir = path.resolve('video_assets');

function main() {
  const timingsPath = path.join(assetsDir, 'timings.json');
  const timings = JSON.parse(fs.readFileSync(timingsPath, 'utf8'));
  const totalSec = timings.reduce((acc, t) => acc + t.duration, 0);

  // 1. Concatenate audio clips into full_narration.wav
  const concatListPath = path.join(assetsDir, 'audio_concat.txt');
  const concatLines = timings.map((t) => {
    const safePath = t.file.replace(/\\/g, '/');
    return `file '${safePath}'`;
  });
  fs.writeFileSync(concatListPath, concatLines.join('\n'));

  const fullAudioPath = path.join(assetsDir, 'full_narration.wav');
  console.log('Concatenating audio clips with ffmpeg...');
  const audioRes = spawnSync(ffmpegPath, [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', concatListPath,
    '-c', 'copy',
    fullAudioPath
  ]);

  if (audioRes.status !== 0 || !fs.existsSync(fullAudioPath)) {
    console.error('Audio concat failed:', audioRes.stderr?.toString());
    process.exit(1);
  }

  // 2. Locate raw webm screen recording
  const rawVideoDir = path.join(assetsDir, 'raw_video');
  const videoFiles = fs.readdirSync(rawVideoDir).filter((f) => f.endsWith('.webm'));
  if (videoFiles.length === 0) {
    console.error('No raw webm found in', rawVideoDir);
    process.exit(1);
  }
  const rawVideoPath = path.join(rawVideoDir, videoFiles[0]);
  console.log('Using raw video:', rawVideoPath);

  // 3. Mux into polished 16:9 Full HD MP4 (with subtle fade-in/out & clean audio sync)
  const fadeOutStart = Math.max(1, totalSec - 0.8).toFixed(2);
  const publicMp4Path = path.resolve('public', 'aslcheck-pro-demo-16x9.mp4');
  const rootMp4Path = path.resolve('aslcheck-pro-demo-16x9.mp4');

  console.log(`Muxing final 1920x1080 MP4 (${totalSec.toFixed(1)}s)...`);
  const muxRes = spawnSync(ffmpegPath, [
    '-y',
    '-i', rawVideoPath,
    '-i', fullAudioPath,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-vf', `fps=30,scale=1920:1080:flags=lanczos,fade=t=in:st=0:d=0.45,fade=t=out:st=${fadeOutStart}:d=0.75`,
    '-c:v', 'h264_mf',
    '-b:v', '2200k',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    '-shortest',
    publicMp4Path
  ]);

  if (muxRes.status !== 0 || !fs.existsSync(publicMp4Path)) {
    console.error('Mux failed:', muxRes.stderr?.toString());
    process.exit(1);
  }

  const sizeMb = (fs.statSync(publicMp4Path).size / (1024 * 1024)).toFixed(2);
  console.log(`SUCCESS! Saved public MP4: ${publicMp4Path} (${sizeMb} MB)`);

  fs.copyFileSync(publicMp4Path, rootMp4Path);

  // Copy to User Desktop as well
  const desktopPath = path.join(
    process.env.USERPROFILE || 'C:\\Users\\KAMRON',
    'Desktop',
    'aslcheck-pro-demo-16x9.mp4'
  );
  try {
    fs.copyFileSync(publicMp4Path, desktopPath);
    console.log(`Copied to Desktop: ${desktopPath}`);
  } catch (e) {
    console.warn('Could not copy to Desktop:', e.message);
  }

  // 4. Generate crisp updated video-poster.jpg around Scene 3 (Geo-Radar) or Scene 1
  const posterPath = path.resolve('public', 'video-poster.jpg');
  const s3 = timings.find((t) => t.id === 3);
  const posterTs = s3 ? Math.round(s3.start + 6) : 5;
  spawnSync(ffmpegPath, [
    '-y',
    '-ss', String(posterTs),
    '-i', publicMp4Path,
    '-frames:v', '1',
    '-q:v', '2',
    posterPath
  ]);
  if (fs.existsSync(posterPath)) {
    console.log('Updated poster image:', posterPath);
  }
}

main();
