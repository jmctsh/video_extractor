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

## Troubleshooting: Electron Installation Issues

If you encounter issues installing Electron (e.g., `install.js` failed, `RequestError: connect ETIMEDOUT`, or permission errors), it is often due to network restrictions or cached binary issues.

### Solution

1. **Use a Mirror**: Create a `.npmrc` file in the project root with the following content to use the TaoBao/Aliyun mirror for Electron binaries:
   ```ini
   electron_mirror=https://npmmirror.com/mirrors/electron/
   electron_custom_dir={{ version }}
   ```

2. **Clean Cache & Reinstall**:
   Run the following commands to clean the npm cache and reinstall dependencies:
   ```bash
   npm cache clean --force
   rm -rf node_modules
   npm install
   ```
