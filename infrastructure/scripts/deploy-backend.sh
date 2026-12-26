#!/usr/bin/env bash
# Deploys ONLY the isolated Muftiazambihar CloudFormation stack and Lambda API.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
source "${SCRIPT_DIR}/_safety_guard.sh"
verify_muftiazambihar_isolation

REGION="${AWS_REGION:-ap-south-1}"
STACK_NAME="${AWS_STACK_NAME:-muftiazambihar-production}"
FRONTEND_BUCKET="${S3_FRONTEND_BUCKET:-muftiazambihar-frontend-728709252507}"
MEDIA_BUCKET="${S3_MEDIA_BUCKET:-muftiazambihar-media-728709252507}"
ALLOWED_ORIGIN="${ALLOWED_ORIGIN:?Set ALLOWED_ORIGIN (e.g. https://yourdomain.com)}"
BUDGET_EMAIL="${BUDGET_ALERT_EMAIL:-}"

echo "Deploying isolated CloudFormation stack $STACK_NAME in $REGION..."
aws cloudformation deploy \
  --region "$REGION" \
  --stack-name "$STACK_NAME" \
  --template-file "${ROOT_DIR}/infrastructure/cloudformation-template.yaml" \
  --capabilities CAPABILITY_NAMED_IAM \
  --tags \
    Project=Muftiazambihar \
    Environment=Production \
    ManagedBy=CloudFormation \
    Owner=IndependentWebsite \
  --parameter-overrides \
    ProjectPrefix=muftiazambihar \
    FrontendBucketName="$FRONTEND_BUCKET" \
    MediaBucketName="$MEDIA_BUCKET" \
    AllowedOrigin="$ALLOWED_ORIGIN" \
    BudgetAlertEmail="$BUDGET_EMAIL"

echo "Building and packaging zero-dependency Lambda backend (muftiazambihar-api)..."
pushd "${ROOT_DIR}/infrastructure/lambda" >/dev/null
../../node_modules/.bin/tsc -p tsconfig.json
ZIP_PATH="/tmp/${STACK_NAME}-lambda.zip"
rm -f "$ZIP_PATH"
(cd dist && zip -qr "$ZIP_PATH" .)
popd >/dev/null

aws lambda update-function-code \
  --region "$REGION" \
  --function-name "muftiazambihar-api" \
  --zip-file "fileb://${ZIP_PATH}"

rm -f "$ZIP_PATH"
echo "Isolated backend deployed. Stack outputs:"
aws cloudformation describe-stacks \
  --region "$REGION" \
  --stack-name "$STACK_NAME" \
  --query "Stacks[0].Outputs" \
  --output table
