# Installation Guide

Complete installation instructions for FluxCopy on all supported platforms.

---

## 📋 Table of Contents

- [System Requirements](#system-requirements)
- [Quick Install](#quick-install)
- [Platform-Specific Instructions](#platform-specific-instructions)
  - [macOS](#macos)
  - [Windows](#windows)
  - [Linux](#linux)
- [Building from Source](#building-from-source)
- [Troubleshooting](#troubleshooting)

---

## 🖥️ System Requirements

### Minimum Requirements

- **Operating System:**
  - macOS 10.13 (High Sierra) or later
  - Windows 10 or later
  - Ubuntu 18.04, Debian 10, or equivalent Linux distribution

- **Hardware:**
  - 2 GB RAM (4 GB recommended)
  - 100 MB free disk space for application
  - Additional space for copied files

- **Software:**
  - No additional software required for end users
  - Developers need Node.js 16.x or higher

---

## ⚡ Quick Install

### For End Users

1. Download the appropriate installer for your platform from [Releases](https://github.com/yourusername/flux-copy/releases)
2. Run the installer
3. Launch FluxCopy from your applications folder

### For Developers

```bash
# Clone repository
git clone https://github.com/yourusername/flux-copy.git
cd flux-copy

# Install dependencies
npm install

# Run in development mode
npm run dev
```

---

## 🍎 macOS

### Method 1: DMG Installer (Recommended)

1. **Download** `FluxCopy-1.0.0-arm64.dmg` (Apple Silicon) or `FluxCopy-1.0.0-x64.dmg` (Intel)
   
2. **Open** the DMG file

3. **Drag** FluxCopy to your Applications folder

4. **Launch** from Applications or Spotlight

5. **First Launch:**
   - Right-click FluxCopy and select "Open"
   - Click "Open" in the security dialog
   - (Required only for first launch due to Gatekeeper)

### Method 2: ZIP Archive

1. **Download** `FluxCopy-1.0.0-mac.zip`

2. **Extract** the ZIP file

3. **Move** FluxCopy.app to Applications folder

4. **Launch** from Applications

### Verifying the Installation

```bash
# Check if installed
ls -la /Applications/FluxCopy.app

# Check version
/Applications/FluxCopy.app/Contents/MacOS/FluxCopy --version
```

### Uninstalling

```bash
# Remove application
rm -rf /Applications/FluxCopy.app

# Remove user data (optional)
rm -rf ~/Library/Application\ Support/fluxcopy
```

---

## 🪟 Windows

### Method 1: NSIS Installer (Recommended)

1. **Download** `FluxCopy-Setup-1.0.0.exe`

2. **Run** the installer
   - May need to click "More info" → "Run anyway" if Windows SmartScreen appears

3. **Follow** installation wizard
   - Choose installation location
   - Select Start Menu folder
   - Choose whether to create desktop shortcut

4. **Launch** from Start Menu or desktop shortcut

### Method 2: Portable Version

1. **Download** `FluxCopy-1.0.0-win-portable.exe`

2. **Run** directly - no installation needed

3. **Note:** Portable version doesn't add Start Menu entries

### Verifying the Installation

```powershell
# Check installation directory
dir "C:\Program Files\FluxCopy"

# Check version
"C:\Program Files\FluxCopy\FluxCopy.exe" --version
```

### Uninstalling

**Via Control Panel:**
1. Open Control Panel → Programs → Programs and Features
2. Find FluxCopy
3. Click "Uninstall"

**Via Settings:**
1. Open Settings → Apps → Apps & features
2. Find FluxCopy
3. Click "Uninstall"

---

## 🐧 Linux

### Method 1: AppImage (Recommended)

1. **Download** `FluxCopy-1.0.0.AppImage`

2. **Make executable:**
   ```bash
   chmod +x FluxCopy-1.0.0.AppImage
   ```

3. **Run:**
   ```bash
   ./FluxCopy-1.0.0.AppImage
   ```

4. **Optional - Install system-wide:**
   ```bash
   sudo mv FluxCopy-1.0.0.AppImage /usr/local/bin/fluxcopy
   sudo chmod +x /usr/local/bin/fluxcopy
   ```

### Method 2: DEB Package (Debian/Ubuntu)

1. **Download** `fluxcopy_1.0.0_amd64.deb`

2. **Install:**
   ```bash
   sudo dpkg -i fluxcopy_1.0.0_amd64.deb
   
   # If dependencies missing:
   sudo apt-get install -f
   ```

3. **Launch:**
   ```bash
   fluxcopy
   # Or from application menu
   ```

### Method 3: RPM Package (Fedora/RHEL/CentOS)

1. **Download** `fluxcopy-1.0.0.x86_64.rpm`

2. **Install:**
   ```bash
   sudo rpm -i fluxcopy-1.0.0.x86_64.rpm
   
   # Or using dnf:
   sudo dnf install fluxcopy-1.0.0.x86_64.rpm
   ```

3. **Launch:**
   ```bash
   fluxcopy
   ```

### Verifying the Installation

```bash
# Check if installed
which fluxcopy

# Check version
fluxcopy --version

# Check desktop entry
ls /usr/share/applications/fluxcopy.desktop
```

### Uninstalling

**AppImage:**
```bash
# Just delete the file
rm /usr/local/bin/fluxcopy
```

**DEB:**
```bash
sudo apt-get remove fluxcopy
```

**RPM:**
```bash
sudo rpm -e fluxcopy
# Or using dnf:
sudo dnf remove fluxcopy
```

---

## 🔨 Building from Source

### Prerequisites

1. **Install Node.js:**
   - Download from [nodejs.org](https://nodejs.org/)
   - Version 16.x or higher required

2. **Install Git:**
   - macOS: Included with Xcode Command Line Tools
   - Windows: Download from [git-scm.com](https://git-scm.com/)
   - Linux: `sudo apt-get install git`

### Build Steps

1. **Clone Repository:**
   ```bash
   git clone https://github.com/yourusername/flux-copy.git
   cd flux-copy
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Development Mode:**
   ```bash
   npm run dev
   ```

4. **Build for Production:**
   ```bash
   # Build for current platform
   npm run build
   
   # Build for specific platforms
   npm run build:mac     # macOS
   npm run build:win     # Windows
   npm run build:linux   # Linux
   ```

5. **Output Location:**
   ```
   dist/
   ├── mac/              # macOS builds
   ├── win/              # Windows builds
   └── linux/            # Linux builds
   ```

---

## 🔧 Troubleshooting

### macOS

**Issue:** "FluxCopy is damaged and can't be opened"
- **Solution:** 
  ```bash
  sudo xattr -rd com.apple.quarantine /Applications/FluxCopy.app
  ```

**Issue:** Application won't start
- **Solution:** Check Console.app for error messages
- Try: `killall FluxCopy` then relaunch

### Windows

**Issue:** Windows Defender blocks installation
- **Solution:** Click "More info" → "Run anyway"
- Add exception if you trust the source

**Issue:** "VCRUNTIME140.dll not found"
- **Solution:** Install [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe)

### Linux

**Issue:** AppImage won't run
- **Solution:** 
  ```bash
  # Install FUSE
  sudo apt-get install fuse
  # Or for newer systems
  sudo apt-get install libfuse2
  ```

**Issue:** No icon in application menu
- **Solution:** 
  ```bash
  sudo update-desktop-database
  ```

### All Platforms

**Issue:** Application crashes on startup
- **Solution:** 
  1. Delete application data:
     - macOS: `~/Library/Application Support/fluxcopy`
     - Windows: `%APPDATA%\fluxcopy`
     - Linux: `~/.config/fluxcopy`
  2. Reinstall application

**Issue:** Slow performance
- **Solution:**
  - Close other applications
  - Free up disk space
  - Check antivirus isn't scanning copied files in real-time

---

## 📞 Need Help?

- **Documentation:** See [README.md](README.md)
- **Issues:** [GitHub Issues](https://github.com/yourusername/flux-copy/issues)
- **Security:** See [SECURITY.md](SECURITY.md)
- **Contributing:** See [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 🔄 Updating

### Automatic Updates

Automatic updates are not currently implemented. To update:

1. Download latest version
2. Install over existing version
3. Your settings will be preserved

### Check for Updates

Watch the [Releases page](https://github.com/yourusername/flux-copy/releases) for new versions.

---

Last updated: November 10, 2025

