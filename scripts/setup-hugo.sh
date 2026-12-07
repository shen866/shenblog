#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

download() {
  local url="$1" file="$2" checksum="$3"
  curl --fail --silent --show-error --location --retry 3 "$url" -o "$file"
  printf '%s  %s\n' "$checksum" "$file" | shasum -a 256 --check --status
}

if [[ ! -f themes/hextra-0.13.0/theme.toml ]]; then
  download https://codeload.github.com/imfing/hextra/tar.gz/refs/tags/v0.13.0 \
    "$tmp/hextra.tar.gz" 603dc5576aa1af84531e303ff376b0bff2213ee0391727a514e0d3bdd26ad006
  mkdir -p "$tmp/hextra" themes
  tar -xzf "$tmp/hextra.tar.gz" -C "$tmp/hextra" --strip-components=1
  mv "$tmp/hextra" themes/hextra-0.13.0
fi

mkdir -p assets/vendor
if [[ ! -f assets/vendor/flexsearch-0.8.143.js ]]; then
  download https://cdn.jsdelivr.net/npm/flexsearch@0.8.143/dist/flexsearch.bundle.min.js \
    "$tmp/flexsearch.js" 433e941a8a573ebb9931fc16fc75266ab6b93f569ac2fb4f3dc66882e0416f4c
  mv "$tmp/flexsearch.js" assets/vendor/flexsearch-0.8.143.js
fi

if [[ ! -f assets/vendor/mermaid-11.12.2.js ]]; then
  download https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.min.js \
    "$tmp/mermaid.js" d0830a6c05546e9edb8fe20a8f545f3e0dc7c4c3134d584bad9c13a99d7a71e0
  mv "$tmp/mermaid.js" assets/vendor/mermaid-11.12.2.js
fi

if [[ ! -f static/vendor/katex-0.16.27/katex.min.css ]]; then
  download https://registry.npmjs.org/katex/-/katex-0.16.27.tgz \
    "$tmp/katex.tgz" 058e0026c75c773435122cb5788b1d0958c5f75f32f6df3d9c823f60c6b72992
  mkdir -p "$tmp/katex" static/vendor
  tar -xzf "$tmp/katex.tgz" -C "$tmp/katex" --strip-components=2 \
    package/dist/katex.css package/dist/katex.min.css package/dist/fonts
  tar -xzf "$tmp/katex.tgz" -C "$tmp/katex" --strip-components=1 package/LICENSE
  mv "$tmp/katex" static/vendor/katex-0.16.27
fi
