#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
desktop_dir="$repo_root/apps/desktop"

if ! command -v cargo >/dev/null 2>&1; then
  echo "cargo not found. Install Rust via rustup and ensure cargo is on PATH." >&2
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "npm not found. Install Node.js/npm and ensure npm is on PATH." >&2
  exit 1
fi

cd "$repo_root"
echo "==> cargo fmt --check"
cargo fmt --all -- --check
echo "==> cargo clippy"
cargo clippy --workspace --all-targets -- -D warnings
echo "==> cargo test"
cargo test --workspace

cd "$desktop_dir"
echo "==> npm run lint"
npm run lint
echo "==> npm run test"
npm run test
echo "==> npm run build"
npm run build

echo "All checks passed."
