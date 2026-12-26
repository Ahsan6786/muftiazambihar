#!/usr/bin/env bash
# Builds the static S3 export bundle (./out) using NEXT_PUBLIC_API_URL while safely
# stashing server-only Next.js Route Handlers/proxy/dynamic sitemap during the export build.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
STASH_DIR="${ROOT_DIR}/.static-build-stash"

restore_server_files() {
  if [[ -d "${STASH_DIR}/api" ]]; then
    mv "${STASH_DIR}/api" "${ROOT_DIR}/src/app/api"
  fi
  if [[ -f "${STASH_DIR}/proxy.ts" ]]; then
    mv "${STASH_DIR}/proxy.ts" "${ROOT_DIR}/src/proxy.ts"
  fi
  if [[ -f "${STASH_DIR}/sitemap.ts" ]]; then
    mv "${STASH_DIR}/sitemap.ts" "${ROOT_DIR}/src/app/sitemap.ts"
  fi
  rmdir "$STASH_DIR" 2>/dev/null || true
}

trap restore_server_files EXIT

rm -rf "$STASH_DIR" "${ROOT_DIR}/out" "${ROOT_DIR}/.next-export"
mkdir -p "$STASH_DIR"

if [[ -d "${ROOT_DIR}/src/app/api" ]]; then
  mv "${ROOT_DIR}/src/app/api" "${STASH_DIR}/api"
fi
if [[ -f "${ROOT_DIR}/src/proxy.ts" ]]; then
  mv "${ROOT_DIR}/src/proxy.ts" "${STASH_DIR}/proxy.ts"
fi
if [[ -f "${ROOT_DIR}/src/app/sitemap.ts" ]]; then
  mv "${ROOT_DIR}/src/app/sitemap.ts" "${STASH_DIR}/sitemap.ts"
fi

pushd "$ROOT_DIR" >/dev/null
NEXT_EXPORT=true npm run build
popd >/dev/null

if [[ -d "${ROOT_DIR}/.next-export" && ! -d "${ROOT_DIR}/out" ]]; then
  mv "${ROOT_DIR}/.next-export" "${ROOT_DIR}/out"
fi

test -f "${ROOT_DIR}/out/index.html"
test -f "${ROOT_DIR}/out/en/index.html"
test -f "${ROOT_DIR}/out/ur/index.html"
test -f "${ROOT_DIR}/out/hi/index.html"
test -f "${ROOT_DIR}/out/admin/index.html"
test -f "${ROOT_DIR}/out/admin/login/index.html"
test -f "${ROOT_DIR}/out/admin/articles/index.html"

echo "Static S3 export verified cleanly in ${ROOT_DIR}/out"
