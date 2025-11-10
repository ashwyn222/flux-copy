# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Currently supported versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take the security of FluxCopy seriously. If you discover a security vulnerability, please follow these steps:

### 1. **Do Not** Open a Public Issue

Please do not report security vulnerabilities through public GitHub issues.

### 2. Report Privately

Send details to: **your.email@example.com**

Include:
- Type of vulnerability
- Full paths of source file(s) related to the vulnerability
- Location of affected code (tag/branch/commit)
- Step-by-step instructions to reproduce
- Proof-of-concept or exploit code (if possible)
- Impact assessment

### 3. Response Timeline

- **Initial Response:** Within 48 hours
- **Status Update:** Within 1 week
- **Fix Timeline:** Depends on severity
  - Critical: 1-7 days
  - High: 1-2 weeks
  - Medium: 2-4 weeks
  - Low: As time permits

### 4. Disclosure Policy

- We will acknowledge your report within 48 hours
- We will keep you informed of progress
- We will credit you in the security advisory (unless you prefer anonymity)
- We will coordinate public disclosure timing with you

## Security Best Practices

### For Users

1. **Download from Official Sources**
   - Only download FluxCopy from official releases
   - Verify checksums when available

2. **Keep Updated**
   - Always use the latest version
   - Enable automatic updates if available

3. **Permission Awareness**
   - Be cautious when granting file system permissions
   - Don't copy system files unless necessary

4. **Source Verification**
   - Verify source files before copying
   - Be careful with files from untrusted sources

### For Developers

1. **Dependency Management**
   - Regularly update dependencies
   - Review security advisories
   - Use `npm audit` to check for vulnerabilities

2. **Code Review**
   - All code changes require review
   - Security-sensitive changes need thorough review
   - Test error handling paths

3. **Input Validation**
   - Validate all user inputs
   - Sanitize file paths
   - Check file permissions

4. **Error Handling**
   - Never expose sensitive information in errors
   - Log errors securely
   - Handle all edge cases

## Known Security Considerations

### File System Access

FluxCopy requires file system access to function. Users should:
- Only grant access to necessary directories
- Be aware that the app can read/write files
- Review selected paths before copying

### Symbolic Links

FluxCopy skips symbolic links by default to prevent:
- Infinite loops
- Accidental copying of system files
- Security vulnerabilities

### Permission Handling

The app respects file system permissions:
- Cannot copy files without read permission
- Cannot write to read-only destinations
- Provides clear error messages for permission issues

## Security Features

### Built-in Protections

1. **Path Validation**
   - Prevents copying to source's child folder
   - Blocks copying folder to itself
   - Validates all paths before operations

2. **Symlink Detection**
   - Automatically skips symbolic links
   - Prevents infinite loops
   - Logs skipped symlinks

3. **Disk Space Checks**
   - Validates available space before copying
   - Prevents partial copies due to full disk

4. **Error Isolation**
   - Errors don't stop entire operation
   - Each file handled independently
   - Comprehensive error logging

## Vulnerability Disclosure Timeline

When we receive a security report:

1. **Day 0:** Report received and acknowledged
2. **Day 1-7:** Investigation and validation
3. **Day 7-14:** Develop and test fix
4. **Day 14-21:** Prepare security advisory
5. **Day 21-30:** Public disclosure and release

We may adjust this timeline based on:
- Complexity of the issue
- Coordination with other parties
- Availability of mitigations

## Credit

We appreciate security researchers who help keep FluxCopy secure. We will:
- Acknowledge your contribution (with your permission)
- List you in our security hall of fame
- Provide proper attribution in CVE and advisories

## Contact

For security concerns:
- **Email:** your.email@example.com
- **PGP Key:** Available upon request

For general questions:
- Use GitHub Discussions
- Open an issue (non-security)

---

Last updated: November 10, 2025

