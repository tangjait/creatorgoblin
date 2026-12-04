#!/usr/bin/env bash
# Run gitleaks against the staged patch. Downloads a pinned binary into .cache/ on first use.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=8.24.3
os=$(uname -s | tr '[:upper:]' '[:lower:]')
arch=$(uname -m)
case "$arch" in
  x86_64|amd64) arch=x64 ;;
  aarch64|arm64) arch=arm64 ;;
esac
bin=".cache/gitleaks/${VERSION}/gitleaks"
if [ ! -x "$bin" ]; then
  mkdir -p "$(dirname "$bin")"
  url="https://github.com/gitleaks/gitleaks/releases/download/v${VERSION}/gitleaks_${VERSION}_${os}_${arch}.tar.gz"
  tmp=$(mktemp)
  curl -fsSL "$url" -o "$tmp"
  tar -xzf "$tmp" -C "$(dirname "$bin")" gitleaks
  rm -f "$tmp"
  chmod +x "$bin"
fi
exec "$bin" protect --staged --redact --no-banner
