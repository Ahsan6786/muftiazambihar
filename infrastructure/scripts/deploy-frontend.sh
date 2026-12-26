#!/usr/bin/env bash
# Syncs static frontend build (./out) ONLY to the isolated muftiazambihar frontend bucket.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
source "${SCRIPT_DIR}/_safety_guard.sh"
verify_muftiazambihar_isolation

REGION="${AWS_REGION:-ap-south-1}"
FRONTEND_BUCKET="${S3_FRONTEND_BUCKET:-muftiazambihar-frontend-597437436068}"
BUILD_DIR="${ROOT_DIR}/out"

if [[ ! -d "$BUILD_DIR" ]]; then
  echo "Error: Static export directory '$BUILD_DIR' not found."
  exit 1
fi

echo "Syncing $BUILD_DIR -> s3://${FRONTEND_BUCKET} ($REGION)..."
aws s3 sync "$BUILD_DIR" "s3://${FRONTEND_BUCKET}" \
  --region "$REGION" \
  --delete \
  --exclude "_next/static/*" \
  --exclude "media/*" \
  --cache-control "public, max-age=300, must-revalidate"

if [[ -d "${BUILD_DIR}/_next/static" ]]; then
  aws s3 sync "${BUILD_DIR}/_next/static" "s3://${FRONTEND_BUCKET}/_next/static" \
    --region "$REGION" \
    --cache-control "public, max-age=31536000, immutable"
fi

if [[ -d "${BUILD_DIR}/media" ]]; then
  aws s3 sync "${BUILD_DIR}/media" "s3://${FRONTEND_BUCKET}/media" \
    --region "$REGION" \
    --cache-control "public, max-age=604800, stale-while-revalidate=86400"
fi

echo "Frontend synced cleanly to isolated bucket ${FRONTEND_BUCKET}."
