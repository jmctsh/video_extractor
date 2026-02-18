const fs = require('fs');
const os = require('os');
const path = require('path');
const packager = require('electron-packager');

const OUTPUT_DIR_NAME = process.env.BUILD_OUT_DIR || 'dist-final';
const OUTPUT_DIR = path.resolve(__dirname, OUTPUT_DIR_NAME);
const STAGING_DIR = path.join(os.tmpdir(), `video_extractor-packager-${process.pid}`);
const IGNORED_ROOT_DIRS = new Set([
  '.git',
  'release-builds'
]);
IGNORED_ROOT_DIRS.add(OUTPUT_DIR_NAME);

function shouldSkipPath(sourceRoot, filePath) {
  const normalize = (value) =>
    value.replace(/^\\\\\?\\/, '').replace(/\\/g, '/').toLowerCase();

  const normalizedRoot = normalize(sourceRoot);
  const normalizedPath = normalize(filePath);

  if (!normalizedPath.startsWith(normalizedRoot)) return false;

  const rel = normalizedPath.slice(normalizedRoot.length).replace(/^\/+/, '');
  if (!rel) return false;

  const rootDir = rel.split('/')[0];
  if (rootDir === 'dist' || rootDir.startsWith('dist-')) return true;
  if (IGNORED_ROOT_DIRS.has(rootDir)) return true;

  // Keep only the x64 ffprobe binary needed by this Windows x64 build.
  if (/^node_modules\/ffprobe-static\/bin\/darwin(\/|$)/.test(rel)) return true;
  if (/^node_modules\/ffprobe-static\/bin\/linux(\/|$)/.test(rel)) return true;
  if (/^node_modules\/ffprobe-static\/bin\/win32\/ia32(\/|$)/.test(rel)) return true;

  return false;
}

function prepareStagingDir() {
  if (fs.existsSync(STAGING_DIR)) {
    fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  }

  fs.cpSync(__dirname, STAGING_DIR, {
    recursive: true,
    filter: (srcPath) => !shouldSkipPath(__dirname, srcPath)
  });
}

async function build() {
  console.log('Building...');
  prepareStagingDir();

  try {
    const appPaths = await packager({
      dir: STAGING_DIR,
      name: 'video_extractor',
      platform: 'win32',
      arch: 'x64',
      out: OUTPUT_DIR,
      overwrite: true,
      prune: true,
      asar: {
        // Only unpack binaries that must be executable at runtime.
        unpack: '**/node_modules/{ffmpeg-static/ffmpeg.exe,ffprobe-static/bin/win32/x64/ffprobe.exe}'
      },
      ignore: /^\/\.git($|\/)/
    });

    console.log(`Build complete! Output path: ${appPaths}`);
  } finally {
    fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  }
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
