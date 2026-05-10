#!/bin/bash
# Setup script for Gemini (Vertex AI) provider
# Uses your existing GCP ADC - no API key needed

set -e

echo "=== ES Picture - Gemini Setup ==="
echo ""

# Get project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT_ID" ]; then
  echo "ERROR: No GCP project set. Run: gcloud config set project YOUR_PROJECT_ID"
  exit 1
fi
echo "GCP Project: $PROJECT_ID"

# Check ADC
echo ""
echo "Checking Application Default Credentials..."
if gcloud auth application-default print-access-token &>/dev/null; then
  echo "ADC is configured."
else
  echo "ADC not found. Running login..."
  gcloud auth application-default login
fi

# Enable Vertex AI API
echo ""
echo "Ensuring Vertex AI API is enabled..."
gcloud services enable aiplatform.googleapis.com --project="$PROJECT_ID" 2>/dev/null && echo "Vertex AI API enabled." || echo "Vertex AI API already enabled (or check permissions)."

# Write .env
ENV_FILE="server/.env"
echo ""
if [ -f "$ENV_FILE" ]; then
  echo "Found existing $ENV_FILE - updating AI_PROVIDER and GEMINI_PROJECT_ID..."
  # Update or add AI_PROVIDER
  if grep -q "^AI_PROVIDER=" "$ENV_FILE"; then
    sed -i '' 's/^AI_PROVIDER=.*/AI_PROVIDER=gemini/' "$ENV_FILE"
  else
    echo "AI_PROVIDER=gemini" >> "$ENV_FILE"
  fi
  # Update or add GEMINI_PROJECT_ID
  if grep -q "^GEMINI_PROJECT_ID=" "$ENV_FILE"; then
    sed -i '' "s/^GEMINI_PROJECT_ID=.*/GEMINI_PROJECT_ID=$PROJECT_ID/" "$ENV_FILE"
  else
    echo "GEMINI_PROJECT_ID=$PROJECT_ID" >> "$ENV_FILE"
  fi
else
  echo "Creating $ENV_FILE..."
  cat > "$ENV_FILE" <<EOF
AI_PROVIDER=gemini
GEMINI_PROJECT_ID=$PROJECT_ID
PORT=3001
EOF
fi

echo ""
echo "=== Done! ==="
echo ""
echo "Your server/.env is configured for Gemini with:"
echo "  AI_PROVIDER=gemini"
echo "  GEMINI_PROJECT_ID=$PROJECT_ID"
echo "  Auth: Application Default Credentials (no API key needed)"
echo ""
echo "To switch to OpenAI later, edit server/.env:"
echo "  AI_PROVIDER=openai"
echo "  OPENAI_API_KEY=sk-your-key"
echo ""
echo "Start the app: npm run dev"
