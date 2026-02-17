const packager = require('electron-packager');

async function build() {
  console.log('Building...');
  const appPaths = await packager({
    dir: '.',
    name: 'video_extractor',
    platform: 'win32',
    arch: 'x64',
    out: 'dist-final',
    overwrite: true,
    asar: {
      unpack: '**/node_modules/{ffmpeg-static,ffprobe-static}/**'
    },
    prune: true
  });
  console.log(`Build complete! Output path: ${appPaths}`);
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
