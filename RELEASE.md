# Creating a GitHub Release

This guide explains how to create your first release on GitHub.

---

## 📦 Prerequisites

- ✅ Code pushed to GitHub
- ✅ Built application files ready (run `npm run build` first)

---

## 🏗️ Step 1: Build the Application

```bash
# Install dependencies (if not done already)
npm install

# Build for all platforms
npm run build

# Or build for specific platform
npm run build:mac     # macOS only
npm run build:win     # Windows only
npm run build:linux   # Linux only
```

**Build output location:** `dist/`

---

## 📝 Step 2: Prepare Release Files

### macOS Files
- `dist/mac-arm64/FluxCopy-1.0.0-arm64.dmg` (Apple Silicon)
- `dist/mac/FluxCopy-1.0.0.dmg` (Intel)
- `dist/mac/FluxCopy-1.0.0-mac.zip`

### Windows Files
- `dist/FluxCopy Setup 1.0.0.exe` (Installer)
- `dist/FluxCopy 1.0.0.exe` (Portable)

### Linux Files
- `dist/FluxCopy-1.0.0.AppImage`
- `dist/fluxcopy_1.0.0_amd64.deb`

---

## 🚀 Step 3: Create Release on GitHub

### Via GitHub Web Interface

1. **Go to your repository** on GitHub

2. **Click "Releases"** (right sidebar)

3. **Click "Create a new release"**

4. **Fill in release details:**

   **Tag version:**
   ```
   v1.0.0
   ```

   **Release title:**
   ```
   FluxCopy v1.0.0 - Initial Release
   ```

   **Description:** (copy this)
   ```markdown
   ## 🎉 FluxCopy v1.0.0 - Initial Release
   
   A modern, cross-platform desktop application for copying files and folders with real-time progress tracking.
   
   ### ✨ Features
   
   - 🚀 Fast & reliable stream-based file copying
   - 📊 Real-time progress tracking for each file
   - ⏸️ Pause & resume functionality
   - 💾 Pre-flight disk space validation
   - 🔒 Comprehensive safety checks and validations
   - 🔄 Smart conflict resolution with automatic renaming
   - 🔗 Symlink detection to prevent infinite loops
   - 🌓 Beautiful dark mode support
   - 📝 Detailed logging and completion summaries
   - 🖥️ Cross-platform: macOS, Windows, Linux
   
   ### 📥 Downloads
   
   #### macOS
   - **Apple Silicon (M1/M2):** FluxCopy-1.0.0-arm64.dmg
   - **Intel:** FluxCopy-1.0.0.dmg
   
   #### Windows
   - **Installer:** FluxCopy-Setup-1.0.0.exe (Recommended)
   - **Portable:** FluxCopy-1.0.0-win-portable.exe
   
   #### Linux
   - **AppImage:** FluxCopy-1.0.0.AppImage (Universal)
   - **Debian/Ubuntu:** fluxcopy_1.0.0_amd64.deb
   
   ### 📚 Documentation
   
   - [Installation Guide](INSTALL.md)
   - [User Guide](README.md)
   - [API Documentation](API.md)
   - [Contributing](CONTRIBUTING.md)
   
   ### 🔐 Checksums
   
   See `CHECKSUMS.txt` for file integrity verification.
   
   ### 🐛 Known Issues
   
   None at this time.
   
   ### 🙏 Acknowledgments
   
   Thank you to everyone who contributed to making FluxCopy possible!
   
   ---
   
   **Full Changelog**: https://github.com/YOUR-USERNAME/flux-copy/blob/main/CHANGELOG.md
   ```

5. **Upload Release Files:**
   - Drag and drop your built files from `dist/` folder
   - Or click "Attach binaries" and select files

6. **Set as latest release:** ✅ (checked)

7. **Click "Publish release"**

---

## 🔐 Optional: Generate Checksums

For security-conscious users, provide checksums:

```bash
cd dist/

# macOS
shasum -a 256 *.dmg *.zip > CHECKSUMS.txt

# Linux (if building on Linux)
sha256sum *.dmg *.zip *.exe *.AppImage *.deb > CHECKSUMS.txt

# Windows PowerShell
Get-FileHash *.exe,*.dmg,*.zip | Format-List > CHECKSUMS.txt
```

Upload `CHECKSUMS.txt` as an additional release asset.

---

## 📢 Step 4: Announce Your Release

### Update Repository

1. **Add release badge to README.md:**
   ```markdown
   ![Latest Release](https://img.shields.io/github/v/release/YOUR-USERNAME/flux-copy)
   ```

2. **Add download link:**
   ```markdown
   [Download Latest Release](https://github.com/YOUR-USERNAME/flux-copy/releases/latest)
   ```

### Social Media (Optional)

Share your release:
- Twitter/X
- LinkedIn
- Reddit (r/opensource, r/electron, etc.)
- Hacker News
- Dev.to

Example post:
```
🎉 Excited to announce FluxCopy v1.0.0!

A modern, cross-platform file copy app with:
- Real-time progress tracking
- Pause/resume
- Smart conflict resolution
- Dark mode

Built with Electron. Free & open source.

GitHub: https://github.com/YOUR-USERNAME/flux-copy
⭐ Star if you find it useful!

#opensource #electron #productivity
```

---

## 🔄 Future Releases

When releasing updates:

1. **Update version in `package.json`**
2. **Update `CHANGELOG.md`** with changes
3. **Commit and push changes**
4. **Build application**
5. **Create new release with new tag** (e.g., `v1.1.0`)

---

## 📊 Tracking Downloads

GitHub automatically tracks:
- Download count per asset
- Total downloads
- Traffic analytics

View in: Repository → Insights → Traffic

---

## 🎯 Checklist

Before publishing release:

- [ ] All code pushed to GitHub
- [ ] Version number updated in package.json
- [ ] CHANGELOG.md updated
- [ ] Application built for all platforms
- [ ] All builds tested
- [ ] README.md reviewed and updated
- [ ] Release notes prepared
- [ ] Build files ready to upload
- [ ] Checksums generated (optional)
- [ ] Repository placeholders updated (YOUR-USERNAME, email, etc.)

---

## 🆘 Troubleshooting

**Issue:** Build files too large for GitHub
- **Limit:** 2GB per file, 2GB per release
- **Solution:** Use external hosting (AWS S3, DigitalOcean Spaces) and link in release notes

**Issue:** Can't upload files
- **Solution:** Make sure you're using supported file types
- GitHub blocks some executable types - zip them if needed

**Issue:** Release not showing as "latest"
- **Solution:** Check "Set as latest release" box
- Only one release can be marked as latest

---

## 📞 Need Help?

- GitHub Releases Docs: https://docs.github.com/en/repositories/releasing-projects-on-github
- Issues: Open an issue in your repository

---

**Congratulations on your first release!** 🎉

