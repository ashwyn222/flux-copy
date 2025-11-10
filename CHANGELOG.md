# Changelog

All notable changes to FluxCopy will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-10

### 🎉 Initial Release

#### ✨ Features

- **File & Folder Copying** - Copy single/multiple files and entire folder structures
- **Real-time Progress Tracking** - See progress for each file being copied
- **Pause & Resume** - Full control to pause and resume copy operations
- **Dark Mode** - Beautiful light and dark themes with persistent preference
- **Completion Summary** - Detailed summary showing total files, size, successes, and errors
- **Log Viewer** - Comprehensive logging with timestamps and status information
- **View Last Summary** - Access previous copy operation results
- **Custom App Icon** - Professional mouse-themed icon for all platforms

#### 🛡️ Safety & Validation

- **Source Path Validation** - Ensures source files exist before copying
- **Target Path Validation** - Verifies target folder exists and is a directory
- **Empty Source Detection** - Prevents copying empty folders
- **Same Location Prevention** - Blocks copying a folder to itself
- **Nested Folder Prevention** - Prevents copying to a subfolder of source
- **Disk Space Check** - Pre-flight validation of available disk space
- **Symlink Detection** - Safely skips symbolic links to prevent infinite loops
- **File Conflict Resolution** - Automatic renaming with `_copy_N` suffix when duplicates exist

#### 💪 Error Handling

- **User-Friendly Error Messages** - Clear, actionable error descriptions
- **Permission Error Handling** - Specific messages for permission-related issues
- **Continue on Error** - Skips problematic files and continues with others
- **Detailed Error Logging** - All errors logged with file paths and reasons
- **Error Summary** - Completion modal shows all errors encountered

#### 🎨 User Interface

- **Modern Design** - Clean, minimal interface with soft shadows
- **Responsive Layout** - Adapts to content and window size
- **Fixed Progress Header** - File list scrolls while header stays visible
- **Status Indicators** - Visual badges for Not Started, In Progress, Done, Error
- **File Size Display** - Human-readable file sizes with KB/MB/GB formatting
- **Progress Bars** - Individual progress bars for each file
- **Rename Notifications** - Shows when files are renamed due to conflicts
- **Error Messages** - Inline error messages for failed files

#### 🔧 Technical

- **Electron Framework** - Cross-platform desktop application
- **Stream-based Copying** - Efficient file copying with progress events
- **IPC Communication** - Clean separation between main and renderer processes
- **Recursive Directory Traversal** - Handles nested folder structures
- **Path Normalization** - Proper handling of file paths across platforms
- **State Management** - Centralized state in renderer process
- **CSS Variables** - Theme management with CSS custom properties
- **Font Awesome Icons** - Professional icon library integration

#### 📦 Build & Distribution

- **electron-builder** - Professional packaging for all platforms
- **macOS Support** - DMG and ZIP distribution formats
- **Windows Support** - NSIS installer and portable executable
- **Linux Support** - AppImage and DEB packages
- **Platform-specific Icons** - ICNS (macOS), ICO (Windows), PNG (Linux)

---

## [Unreleased]

### Planned Features

- Multi-language support (i18n)
- Custom file filters
- Scheduled operations
- File comparison
- Network location support
- Cloud storage integration

---

## Version History

- **1.0.0** - Initial stable release (2025-11-10)

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for information on how to contribute to this project.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

