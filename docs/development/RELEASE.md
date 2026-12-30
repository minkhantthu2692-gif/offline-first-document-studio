# Release Engineering

Target platforms:
- Windows x64: MSI and/or NSIS.
- macOS: Apple Silicon and Intel where feasible; APP/DMG, signing and notarization.
- Linux x64: AppImage and DEB; test WebKitGTK/runtime dependencies. ARM64 can follow.

CI:
- format/lint/test on pull requests
- cross-platform build smoke checks
- dependency and license audit
- SBOM and checksums for release artifacts
- signed release artifacts where credentials are available
- stable/beta/nightly channels only after update and rollback behavior is tested
