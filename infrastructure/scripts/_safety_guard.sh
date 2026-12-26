#!/usr/bin/env bash
# Shared deployment isolation guard for Project=Muftiazambihar in SPANYX AWS Account (728709252507).
# Defaults AWS_PROFILE to 'spanyx' and hard-blocks if sts get-caller-identity does not return 728709252507.
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-spanyx}"

verify_muftiazambihar_isolation() {
  if [[ "${DEPLOY_AUTHORIZED:-NO}" != "YES" ]]; then
    echo "BLOCKED: Pre-deployment phase only. Set DEPLOY_AUTHORIZED=YES only after final approval."
    exit 1
  fi

  local expected_account="728709252507"
  local wrong_account="597437436068"
  local expected_region="ap-south-1"
  local active_region="${AWS_REGION:-ap-south-1}"

  if [[ "$active_region" != "$expected_region" ]]; then
    echo "BLOCKED: Expected AWS_REGION=${expected_region}, got '${active_region}'."
    exit 1
  fi

  local active_account
  active_account="$(aws sts get-caller-identity --profile "$AWS_PROFILE" --query Account --output text)"
  if [[ "$active_account" == "$wrong_account" ]]; then
    echo "BLOCKED: Active profile '$AWS_PROFILE' points to wrong account ${wrong_account}. Switch to spanyx (728709252507)."
    exit 1
  fi
  if [[ "$active_account" != "$expected_account" ]]; then
    echo "BLOCKED: Expected AWS Account ${expected_account} (spanyx), got '${active_account}'."
    exit 1
  fi

  local stack_name="${AWS_STACK_NAME:-muftiazambihar-production}"
  local frontend_bucket="${S3_FRONTEND_BUCKET:-muftiazambihar-frontend-728709252507}"
  local media_bucket="${S3_MEDIA_BUCKET:-muftiazambihar-media-728709252507}"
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

  echo "Isolation guard passed: Profile=$AWS_PROFILE Account=$active_account Region=$active_region Stack=$stack_name"
}
