#!/usr/bin/env bash
# Shared deployment isolation guard for Project=Muftiazambihar.
# Ensures scripts NEVER run without explicit authorization or accidentally touch SPANYX or other workloads.
set -euo pipefail

verify_muftiazambihar_isolation() {
  if [[ "${DEPLOY_AUTHORIZED:-NO}" != "YES" ]]; then
    echo "BLOCKED: Pre-deployment phase only. Set DEPLOY_AUTHORIZED=YES only after final approval."
    exit 1
  fi

  local expected_account="597437436068"
  local expected_region="ap-south-1"
  local active_region="${AWS_REGION:-ap-south-1}"

  if [[ "$active_region" != "$expected_region" ]]; then
    echo "BLOCKED: Expected AWS_REGION=${expected_region}, got '${active_region}'."
    exit 1
  fi

  local active_account
  active_account="$(aws sts get-caller-identity --query Account --output text)"
  if [[ "$active_account" != "$expected_account" ]]; then
    echo "BLOCKED: Expected AWS Account ${expected_account}, got '${active_account}'."
    exit 1
  fi

  local stack_name="${AWS_STACK_NAME:-muftiazambihar-production}"
  local frontend_bucket="${S3_FRONTEND_BUCKET:-muftiazambihar-frontend-597437436068}"
  local media_bucket="${S3_MEDIA_BUCKET:-muftiazambihar-media-597437436068}"
  local admin_param="${SSM_ADMIN_PASSWORD_PARAM:-/muftiazambihar/admin/password-hash}"
  local session_param="${SSM_SESSION_SECRET_PARAM:-/muftiazambihar/admin/session-secret}"

  if [[ "$stack_name" != muftiazambihar-* ]]; then
    echo "BLOCKED: Stack name '$stack_name' violates required 'muftiazambihar-' isolation prefix."
    exit 1
  fi
  if [[ "$frontend_bucket" != muftiazambihar-* || "$media_bucket" != muftiazambihar-* ]]; then
    echo "BLOCKED: Bucket names must begin with 'muftiazambihar-'."
    exit 1
  fi
  if [[ "$admin_param" != /muftiazambihar/* || "$session_param" != /muftiazambihar/* ]]; then
    echo "BLOCKED: SSM parameter paths must live under '/muftiazambihar/'."
    exit 1
  fi

  echo "Isolation guard passed: Account=$active_account Region=$active_region Stack=$stack_name Prefix=muftiazambihar-"
}
