# Contributing to FluxCopy

Thank you for your interest in contributing to FluxCopy! We welcome contributions from the community.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Documentation](#documentation)

---

## 📜 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. Please be respectful and constructive in all interactions.

### Expected Behavior

- Be respectful of differing viewpoints and experiences
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Trolling, insulting/derogatory comments, or personal attacks
- Public or private harassment
- Publishing others' private information without permission

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 16.x or higher
- **npm** 7.x or higher
- **Git** for version control
- A code editor (VS Code, Sublime Text, etc.)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/flux-copy.git
   cd flux-copy
   ```

3. Add the upstream repository:
   ```bash
   git remote add upstream https://github.com/ORIGINAL-OWNER/flux-copy.git
   ```

---

## 💻 Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run in development mode:**
   ```bash
   npm run dev
   ```

3. **Build the application:**
   ```bash
   npm run build
   ```

---

## 🤝 How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title** - Descriptive summary of the issue
- **Description** - Detailed explanation of the problem
- **Steps to reproduce** - Numbered list of steps
- **Expected behavior** - What should happen
- **Actual behavior** - What actually happens
- **Environment** - OS, Node.js version, FluxCopy version
- **Screenshots** - If applicable
- **Logs** - Any relevant error messages

**Example Bug Report:**

```markdown
**Title:** Copy fails for files larger than 2GB

**Description:**
When copying files larger than 2GB, the operation fails with an error.

**Steps to Reproduce:**
1. Select a file larger than 2GB as source
2. Select a target folder
3. Click "Start Copy"

**Expected:** File should copy successfully
**Actual:** Error: "File too large" appears

**Environment:**
- OS: macOS 13.2
- Node.js: v18.12.0
- FluxCopy: v1.0.0

**Logs:**
[19:16:11] Error copying /path/to/large-file.zip: File too large
```

### Suggesting Features

Feature requests are welcome! Please include:

- **Clear title** - Descriptive summary
- **Problem statement** - What problem does this solve?
- **Proposed solution** - How should it work?
- **Alternatives** - Any alternative solutions considered?
- **Additional context** - Screenshots, mockups, examples

### Code Contributions

1. **Check existing issues** - See if someone is already working on it
2. **Create an issue** - Discuss your idea before coding
3. **Get approval** - Wait for maintainer feedback
4. **Create a branch** - Use descriptive branch names
5. **Write code** - Follow our coding standards
6. **Test thoroughly** - Ensure no regressions
7. **Submit PR** - Follow our PR guidelines

---

## 📏 Coding Standards

### JavaScript Style

- **Indentation:** 2 spaces (no tabs)
- **Semicolons:** Optional but be consistent
- **Quotes:** Single quotes for strings
- **Line length:** Max 100 characters
- **Naming:**
  - `camelCase` for variables and functions
  - `PascalCase` for classes
  - `UPPER_SNAKE_CASE` for constants

### Code Quality

```javascript
// ✅ Good
async function copyFile(source, target) {
  try {
    const stats = await fs.stat(source);
    return await performCopy(source, target, stats.size);
  } catch (error) {
    const message = getUserFriendlyErrorMessage(error);
    throw new Error(message);
  }
}

// ❌ Bad
function copy_file(src,tgt){
try{var stats=fs.statSync(src);return doCopy(src,tgt,stats.size)}
catch(e){throw e}}
```

### Comments

- Write self-documenting code
- Add comments for complex logic
- Use JSDoc for functions

```javascript
/**
 * Generate unique filename if target already exists
 * @param {string} targetPath - Full path to target file
 * @returns {string} Unique filename with _copy_N suffix if needed
 */
function getUniqueFilename(targetPath) {
  // Implementation...
}
```

### File Organization

- Keep files focused and single-purpose
- Maximum 500 lines per file
- Extract reusable functions to helpers

---

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting, etc.)
- `refactor` - Code refactoring
- `perf` - Performance improvements
- `test` - Adding or updating tests
- `chore` - Maintenance tasks

### Examples

```bash
feat(ui): add dark mode toggle in settings

Added a toggle switch to settings modal for switching between
light and dark themes. User preference is saved to localStorage.

Closes #42
```

```bash
fix(copy): handle permission errors gracefully

Improved error messages for permission-denied errors.
Now shows user-friendly messages with actionable suggestions.

Fixes #58
```

---

## 🔄 Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] Comments added for complex logic
- [ ] Self-review completed
- [ ] No console.log statements left
- [ ] All new features are tested
- [ ] Documentation updated if needed
- [ ] Commit messages follow guidelines

### PR Title Format

```
<type>: <description>
```

Example: `feat: Add network drive support`

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Screenshots
If applicable

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Added tests (if applicable)
```

### Review Process

1. Maintainer reviews your PR
2. Address any feedback
3. Once approved, maintainer will merge
4. Your contribution will be in the next release!

---

## 🧪 Testing

### Manual Testing

Test all affected features:

1. **Basic functionality** - Ensure core features work
2. **Edge cases** - Test boundary conditions
3. **Error handling** - Verify error messages
4. **UI/UX** - Check visual appearance
5. **Cross-platform** - Test on different OS if possible

### Test Checklist

- [ ] File copying works
- [ ] Folder copying works
- [ ] Progress updates correctly
- [ ] Pause/resume works
- [ ] Error handling works
- [ ] Disk space check works
- [ ] File conflicts handled
- [ ] Symlinks skipped
- [ ] UI responsive
- [ ] Dark mode works
- [ ] Logs are correct

---

## 📚 Documentation

### When to Update Docs

- Adding new features
- Changing existing functionality
- Fixing bugs that affect usage
- Adding configuration options

### What to Update

- `README.md` - Main documentation
- `CHANGELOG.md` - Version history
- Code comments - Inline documentation
- This file - If changing contribution process

---

## 🎯 Areas for Contribution

### Good First Issues

Look for issues labeled `good first issue`:
- Small, well-defined tasks
- Great for new contributors
- Clear acceptance criteria

### Help Wanted

Issues labeled `help wanted`:
- Maintainers need assistance
- May require more expertise
- High-impact improvements

### Feature Requests

Check `enhancement` label:
- New features to implement
- Improvements to existing features
- UI/UX enhancements

---

## 📞 Getting Help

- **Questions?** Open a discussion on GitHub
- **Stuck?** Comment on the issue you're working on
- **Ideas?** Create a feature request issue

---

## 🏆 Recognition

Contributors will be:
- Listed in CHANGELOG.md
- Mentioned in release notes
- Added to contributors list (if significant contribution)

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to FluxCopy! 🎉

