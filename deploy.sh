#!/bin/bash

# Bitcoin Chatbot Deployment Script for Google Cloud

set -e  # Exit on any error

# Configuration
PROJECT_ID="your-gcp-project-id"
REGION="us-central1"
API_SERVICE_NAME="bitcoin-chatbot-api"
WEB_SERVICE_NAME="bitcoin-chatbot-web"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Bitcoin Chatbot deployment to Google Cloud${NC}"

# Check if required tools are installed
command -v gcloud >/dev/null 2>&1 || { echo -e "${RED}❌ gcloud CLI is required but not installed.${NC}" >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker is required but not installed.${NC}" >&2; exit 1; }

# Check if project ID is set
if [ "$PROJECT_ID" = "your-gcp-project-id" ]; then
    echo -e "${RED}❌ Please update PROJECT_ID in this script with your actual GCP project ID${NC}"
    exit 1
fi

echo -e "${YELLOW}📋 Using project: $PROJECT_ID${NC}"
echo -e "${YELLOW}📍 Using region: $REGION${NC}"

# Set the project
gcloud config set project $PROJECT_ID

# Enable required APIs
echo -e "${GREEN}🔧 Enabling required Google Cloud APIs...${NC}"
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com

# Create OpenAI API key secret
echo -e "${GREEN}🔐 Creating OpenAI API key secret...${NC}"
read -p "Enter your OpenAI API key: " -s OPENAI_API_KEY
echo
gcloud secrets create openai-api-key --data-file=- <<< "$OPENAI_API_KEY" || echo "Secret may already exist"

# Build and deploy API
echo -e "${GREEN}🏗️ Building and deploying API service...${NC}"
cd api
gcloud builds submit --tag gcr.io/$PROJECT_ID/$API_SERVICE_NAME
gcloud run deploy $API_SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$API_SERVICE_NAME \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars PORT=8080 \
    --set-secrets OPENAI_API_KEY=openai-api-key:latest \
    --memory 512Mi \
    --cpu 1 \
    --max-instances 10

# Get API service URL
API_URL=$(gcloud run services describe $API_SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)')
echo -e "${GREEN}✅ API deployed at: $API_URL${NC}"

# Update web environment with API URL
cd ../web
echo "VITE_API_URL=$API_URL" > .env.production

# Build and deploy Web
echo -e "${GREEN}🏗️ Building and deploying Web service...${NC}"
gcloud builds submit --tag gcr.io/$PROJECT_ID/$WEB_SERVICE_NAME
gcloud run deploy $WEB_SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$WEB_SERVICE_NAME \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --memory 256Mi \
    --cpu 1 \
    --max-instances 10

# Get Web service URL
WEB_URL=$(gcloud run services describe $WEB_SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)')

echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo -e "${GREEN}📱 Web App: $WEB_URL${NC}"
echo -e "${GREEN}🔗 API: $API_URL${NC}"
echo ""
echo -e "${YELLOW}📝 Next steps:${NC}"
echo "1. Update CORS settings in your API if needed"
echo "2. Set up custom domain (optional)"
echo "3. Configure monitoring and logging"
echo "4. Set up CI/CD pipeline"
