#!/bin/bash
# Deploy Bantay Puso ADK Agent to Cloud Run

set -e

PROJECT_ID="bantay-puso"
REGION="asia-southeast1"
SERVICE_NAME="bantay-puso-agent"

echo "🚀 Deploying Bantay Puso ADK Agent to Cloud Run..."

# Build and deploy using ADK CLI
cd "$(dirname "$0")"

# Option 1: Using ADK deploy command (recommended)
echo "Deploying with ADK CLI..."
adk deploy cloud_run \
    --project $PROJECT_ID \
    --region $REGION \
    --with_ui \
    --service_name $SERVICE_NAME

echo "✅ Deployment complete!"
echo ""
echo "📱 Test on iPhone:"
echo "   1. Open Safari on your iPhone 16 Plus"
echo "   2. Navigate to the Cloud Run URL shown above"
echo "   3. Grant camera and microphone permissions"
echo "   4. Start talking to Bantay Puso!"
