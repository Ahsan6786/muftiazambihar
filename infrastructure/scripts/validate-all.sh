#!/usr/bin/env bash
# Read-only pre-deployment validation script against SPANYX account profile (728709252507).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
REGION="${AWS_REGION:-ap-south-1}"
PROFILE="${AWS_PROFILE:-spanyx}"

echo "=== 1. Verifying Target AWS CLI Account Identity (728709252507) ==="
ACTIVE_ACCOUNT="$(aws sts get-caller-identity --profile "$PROFILE" --query Account --output text)"
if [[ "$ACTIVE_ACCOUNT" != "728709252507" ]]; then
  echo "ERROR: Expected account 728709252507 via profile '$PROFILE', got '$ACTIVE_ACCOUNT'."
  exit 1
fi
echo "Confirmed AWS Account: $ACTIVE_ACCOUNT (profile=$PROFILE, region=$REGION)"

echo "=== 2. Validating CloudFormation Template ==="
aws cloudformation validate-template \
  --profile "$PROFILE" \
  --region "$REGION" \
  --template-body "file://${ROOT_DIR}/infrastructure/cloudformation-template.yaml" \
  --output table

echo "=== 3. Validating JSON Policies & Schemas ==="
for json_file in \
  "${ROOT_DIR}/infrastructure/iam/lambda-execution-policy.json" \
  "${ROOT_DIR}/infrastructure/iam/deployer-policy.json" \
  "${ROOT_DIR}/infrastructure/iam/s3-frontend-bucket-policy.json" \
  "${ROOT_DIR}/infrastructure/iam/s3-media-bucket-policy.json" \
  "${ROOT_DIR}/infrastructure/dynamodb/schema.json" \
  "${ROOT_DIR}/infrastructure/s3/cors.json" \
  "${ROOT_DIR}/infrastructure/s3/lifecycle.json"
do
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));' "$json_file"
  echo "OK: $json_file"
done

echo "=== 4. Validating Lambda Backend Build & Tests ==="
pushd "${ROOT_DIR}/infrastructure/lambda" >/dev/null
npm test
popd >/dev/null

echo "=== All pre-deployment checks passed ==="
