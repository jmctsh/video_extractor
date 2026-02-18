# Video Frame Extractor

A simple Electron app to extract the last frame of a video.

## Features
- Drag and drop video upload
- Support for common video formats (MP4, MKV, AVI, etc.)
- One-click extraction of the last frame
- Keeps original resolution
- Open containing folder of the result

## Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   npm start
   ```

## Build for Windows

To package the application into an `.exe` file (and associated resources):

```bash
npm run dist
```

The output will be located in the `dist-final` directory. Look for `video_extractor.exe`.

If `dist-final` is occupied and build fails with `EPERM`, use a temporary output directory:

```bash
# PowerShell
$env:BUILD_OUT_DIR='dist-temp'; npm run dist
```

## 🛠️ Developer Notes & Troubleshooting

### 1. Build Tools: `electron-packager` vs `electron-builder`
We initially tried `electron-builder` but encountered persistent permission issues on Windows related to `winCodeSign` and symlinks. We switched to **`electron-packager`** for a more stable and lightweight packaging experience on Windows.

### 2. Handling Native Binaries (`ffmpeg`)
When packaging with ASAR enabled (default), executable binaries like `ffmpeg.exe` cannot run directly from within the archive.
*   **Configuration**: We configured the build script to unpack these specific modules:
    ```javascript
    asar: {
      unpack: '**/node_modules/{ffmpeg-static/ffmpeg.exe,ffprobe-static/bin/win32/x64/ffprobe.exe}'
    }
    ```
*   **Code Adaptation**: In `main.js`, we must adjust the paths to point to the unpacked directory when the app is packaged:
    ```javascript
    // Fix for running binaries from asar archive
    const ffmpegPath = require('ffmpeg-static').replace(
      'app.asar',
      'app.asar.unpacked'
    );
    const ffprobePath = require('ffprobe-static').path.replace(
      'app.asar',
      'app.asar.unpacked'
    );
    ```

### 3. Large package troubleshooting (> 1GB)
Main causes:
* Old output folders accidentally included in the next build (recursive packaging).
* `ffprobe-static` multi-platform binaries bundled by default.

Current `build.js` strategy:
* Build from a temporary clean staging folder.
* Exclude historical output folders (`dist*`, `release-builds`) from staging.
* Keep only `ffprobe-static/bin/win32/x64/ffprobe.exe` for Windows x64.
* Unpack only required runtime executables (`ffmpeg.exe`, `ffprobe.exe`).

### 4. NPM Network Issues (China)
If `npm install` hangs or fails on Electron download (e.g., `install.js` failed, `RequestError: connect ETIMEDOUT`, or permission errors):
*   **Use a Mirror**: Create a `.npmrc` file in the project root with the following content to use the TaoBao/Aliyun mirror for Electron binaries:
   ```ini
   electron_mirror=https://npmmirror.com/mirrors/electron/
   electron_custom_dir={{ version }}
   ```
*   **Clean Cache & Reinstall**:
   Run the following commands to clean the npm cache and reinstall dependencies:
   ```bash
   npm cache clean --force
   rm -rf node_modules
   npm install
   ```
