# FluxCopy

<div align="center">
  <img src="assets/icons/icon.png" alt="FluxCopy Logo" width="120" height="120">
  
  <p><strong>A modern, cross-platform desktop application for copying files and folders with real-time progress tracking</strong></p>

  ![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-blue)
  ![License](https://img.shields.io/badge/license-MIT-green)
  ![Version](https://img.shields.io/badge/version-1.0.0-orange)
</div>

---

## ✨ Features

- 🚀 **Fast & Reliable** - Stream-based file copying with progress tracking
- 🎯 **Smart Conflict Resolution** - Automatic file renaming when duplicates exist
- 💾 **Disk Space Validation** - Pre-flight checks to ensure sufficient space
- ⏸️ **Pause & Resume** - Full control over copy operations
- 🔒 **Safe Operations** - Prevents infinite loops, validates paths, skips symlinks
- 📊 **Detailed Progress** - Real-time progress for each file with status indicators
- 📝 **Comprehensive Logging** - Track all operations with detailed logs
- 🌓 **Dark Mode** - Beautiful light and dark themes
- 🖥️ **Cross-Platform** - Works seamlessly on macOS, Windows, and Linux

---

## 📸 Screenshots

### Light Theme
![FluxCopy Light Theme](docs/screenshots/light-theme.png)

### Dark Theme
![FluxCopy Dark Theme](docs/screenshots/dark-theme.png)

### Summary
![Summary](docs/screenshots/summary.png)

### View Log
![View Log](docs/screenshots/view_log.png)

### Settings
![Settings](docs/screenshots/settings.png)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 16.x or higher
- **npm** 7.x or higher

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/flux-copy.git
   cd flux-copy
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   # Build for current platform
   npm run build

   # Build for specific platform
   npm run build:mac    # macOS
   npm run build:win    # Windows
   npm run build:linux  # Linux
   ```

---

## 📖 Usage

### Basic Workflow

1. **Select Source** - Choose files or folders to copy
2. **Select Target** - Choose the destination folder
3. **Start Copy** - Click "Start Copy" to begin
4. **Monitor Progress** - Watch real-time progress for each file
5. **Review Summary** - Check the completion summary when done

### Advanced Features

#### Pause & Resume
- Click "Pause Copy" to temporarily halt the operation
- Click "Resume Copy" to continue from where you left off

#### View Logs
- Click "View Log" to see detailed operation logs
- Logs include timestamps, file paths, and status information

#### View Last Summary
- Click "View Last Summary" to see results from the previous copy operation
- Shows total files, size, successes, and errors

#### Dark Mode
- Click the settings icon (⚙️) to toggle between light and dark themes
- Your preference is saved automatically

---

## 🛡️ Safety Features

### Automatic Validations

FluxCopy performs comprehensive checks before starting any operation:

1. **Source Path Validation** - Ensures source files/folders exist
2. **Target Path Validation** - Verifies target folder exists and is writable
3. **Empty Source Detection** - Prevents copying empty folders
4. **Same Location Prevention** - Blocks copying a folder to itself
5. **Nested Folder Prevention** - Stops copying to a child of the source
6. **Disk Space Check** - Verifies sufficient space is available
7. **Symlink Detection** - Safely skips symbolic links to prevent loops

### File Conflict Resolution

When a file already exists at the destination:
- **Automatic Renaming** - Files are renamed with `_copy_N` suffix
- **Examples:**
  - `document.pdf` → `document_copy_1.pdf`
  - `photo.jpg` → `photo_copy_1.jpg`
  - If `file_copy_1.txt` exists → creates `file_copy_2.txt`

### Error Handling

- **User-Friendly Messages** - Clear, actionable error descriptions
- **Continue on Error** - Skips problematic files and continues with others
- **Detailed Error Log** - All errors are logged with file paths and reasons

---

## 🏗️ Architecture

### Technology Stack

- **Electron** - Cross-platform desktop framework
- **Node.js** - Backend runtime
- **JavaScript** - Application logic
- **HTML/CSS** - User interface
- **Font Awesome** - Icon library

### Project Structure

```
flux-copy/
├── main.js              # Electron main process
├── renderer.js          # UI logic and state management
├── index.html           # Application UI structure
├── styles.css           # Styling and themes
├── package.json         # Dependencies and scripts
├── assets/
│   └── icons/          # Application icons
│       ├── icon.png    # Master icon (1024x1024)
│       ├── icon.icns   # macOS icon
│       └── icon.ico    # Windows icon
└── dist/               # Build output (generated)
```

---

## ⚙️ Configuration

### Build Settings

The build configuration in `package.json` includes:

- **App ID:** `com.fluxcopy.app`
- **Product Name:** FluxCopy
- **Category:** Utilities
- **Supported Platforms:** macOS, Windows, Linux

### Customization

You can customize the app by modifying:

- **Colors:** Edit CSS variables in `styles.css`
- **Window Size:** Change dimensions in `main.js` (`createWindow()`)
- **App Name:** Update `app.setName()` in `main.js`

---

## 🐛 Troubleshooting

### Common Issues

#### App won't start
- **Solution:** Ensure Node.js and npm are installed correctly
- Run `npm install` to reinstall dependencies

#### Permission Errors
- **macOS/Linux:** Some system folders require elevated permissions
- **Windows:** Run as administrator for protected locations

#### Slow Copy Speed
- **Large Files:** Progress updates may cause slight overhead
- **Network Drives:** Copying to/from network locations is slower

#### Disk Space Check Fails
- **Solution:** This is a non-critical check; copy will proceed if check fails
- Manually verify available space if concerned

---

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Setup

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Ashwin Kumar Sharma**

- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- [Electron](https://www.electronjs.org/) - Cross-platform desktop framework
- [Font Awesome](https://fontawesome.com/) - Beautiful icon library
- [electron-builder](https://www.electron.build/) - App packaging tool

---

## 📊 Project Status

**Status:** ✅ Production Ready (v1.0.0)

All core features implemented and tested. Ready for distribution.

---

## 🗺️ Roadmap

Future enhancements being considered:

- [ ] Multi-language support (i18n)
- [ ] Custom file filters (by type, size, date)
- [ ] Scheduled/automated copy operations
- [ ] File comparison before copying
- [ ] Network/remote location support
- [ ] Batch operation templates
- [ ] Integration with cloud storage providers

---

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Search [existing issues](https://github.com/yourusername/flux-copy/issues)
3. Create a [new issue](https://github.com/yourusername/flux-copy/issues/new) with:
   - Operating system and version
   - FluxCopy version
   - Steps to reproduce the problem
   - Error messages or logs

---

<div align="center">
  <p>Made with ❤️ by Ashwin Kumar Sharma</p>
  <p>⭐ Star this repo if you find it helpful!</p>
</div>
