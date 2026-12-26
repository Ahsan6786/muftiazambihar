#!/usr/bin/env bash
# Stores isolated SSM SecureString secrets for Muftiazambihar ONLY.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/_safety_guard.sh"
verify_muftiazambihar_isolation

REGION="${AWS_REGION:-ap-south-1}"
ADMIN_PARAM="${SSM_ADMIN_PASSWORD_PARAM:-/muftiazambihar/admin/password-hash}"
SESSION_PARAM="${SSM_SESSION_SECRET_PARAM:-/muftiazambihar/admin/session-secret}"

if [[ -z "${ADMIN_PASSWORD:-}" ]]; then
  read -r -s -p "Enter single Admin Password to store as salted scrypt hash: " ADMIN_PASSWORD
  echo ""
fi

if [[ ${#ADMIN_PASSWORD} -lt 10 ]]; then
  echo "Error: Admin password must be at least 10 characters."
  exit 1
fi

PASSWORD_HASH=$(ADMIN_PASSWORD="$ADMIN_PASSWORD" node -e '
  const crypto = require("crypto");
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(process.env.ADMIN_PASSWORD, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
  process.stdout.write(`scrypt$${salt}$${hash}`);
')
SESSION_SECRET=$(openssl rand -hex 32)

aws ssm put-parameter \
  --region "$REGION" \
  --name "$ADMIN_PARAM" \
  --type SecureString \
  --value "$PASSWORD_HASH" \
  --overwrite

aws ssm add-tags-to-resource \
  --region "$REGION" \
  --resource-type Parameter \
  --resource-id "$ADMIN_PARAM" \
  --tags Key=Project,Value=Muftiazambihar Key=Environment,Value=Production Key=Owner,Value=IndependentWebsite

aws ssm put-parameter \
  --region "$REGION" \
  --name "$SESSION_PARAM" \
  --type SecureString \
  --value "$SESSION_SECRET" \
  --overwrite

aws ssm add-tags-to-resource \
  --region "$REGION" \
  --resource-type Parameter \
  --resource-id "$SESSION_PARAM" \
  --tags Key=Project,Value=Muftiazambihar Key=Environment,Value=Production Key=Owner,Value=IndependentWebsite

echo "Isolated SSM SecureString parameters stored under /muftiazambihar/ in $REGION."
