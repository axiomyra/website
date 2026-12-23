// Makes the web copies of the five project videos, and their posters. The sharing picture and project pictures come from shots.js.
// Run: node media.js   (needs ffmpeg)
const { execFileSync: run } = require('child_process'), fs = require('fs'), path = require('path');
const IN = path.join(__dirname, '..', 'brand', 'project-videos'), OUT = path.join(__dirname, '..', 'website', 'media');
const POSTER_AT = { 'neural-playground': 9, 'route-planner': 11.8, 'green-watch': 10, 'login-guard': 1, 'ask-docs': 1 };
fs.readdirSync(IN).filter(f => f.endsWith('.mp4')).forEach(f => {
  const name = f.slice(3, -4), src = path.join(IN, f), ff = a => run('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
  ff(['-i', src, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(OUT, name + '.mp4')]);
  ff(['-ss', String(POSTER_AT[name]), '-i', src, '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', path.join(OUT, name + '.jpg')]);
});
fs.readdirSync(OUT).forEach(f => console.log(f, Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + ' KB'));
