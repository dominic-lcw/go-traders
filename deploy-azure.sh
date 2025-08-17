#!/bin/bash

# Bitcoin Chatbot Deployment Script for Azure Container Apps

set -e  # Exit on any error

# Configuration
RESOURCE_GROUP="bitcoin-chatbot-rg"
LOCATION="eastus"
CONTAINER_APP_ENV="bitcoin-chatbot-env"
API_APP_NAME="bitcoin-chatbot-api"
WEB_APP_NAME="bitcoin-chatbot-web"
CONTAINER_REGISTRY="bitcoinchatbotregistry"
LOG_ANALYTICS_WORKSPACE="bitcoin-chatbot-logs"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Bitcoin Chatbot deployment to Azure Container Apps${NC}"

# Check if required tools are installed
command -v az >/dev/null 2>&1 || { echo -e "${RED}❌ Azure CLI is required but not installed.${NC}" >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker is required but not installed.${NC}" >&2; exit 1; }

# Check if logged in to Azure
if ! az account show >/dev/null 2>&1; then
    echo -e "${YELLOW}🔐 Please login to Azure...${NC}"
    az login
fi

# Check Azure CLI extensions
echo -e "${GREEN}🔧 Installing/updating required Azure CLI extensions...${NC}"
az extension add --name containerapp --upgrade || true
az extension add --name log-analytics --upgrade || true

echo -e "${YELLOW}📋 Using resource group: $RESOURCE_GROUP${NC}"
echo -e "${YELLOW}📍 Using location: $LOCATION${NC}"

# Create Resource Group
echo -e "${GREEN}📦 Creating resource group...${NC}"
az group create --name $RESOURCE_GROUP --location $LOCATION

# Create Log Analytics Workspace
echo -e "${GREEN}📊 Creating Log Analytics workspace...${NC}"
az monitor log-analytics workspace create \
    --resource-group $RESOURCE_GROUP \
    --workspace-name $LOG_ANALYTICS_WORKSPACE \
    --location $LOCATION

# Get Log Analytics workspace details
LOG_ANALYTICS_KEY=$(az monitor log-analytics workspace get-shared-keys \
    --resource-group $RESOURCE_GROUP \
    --workspace-name $LOG_ANALYTICS_WORKSPACE \
    --query "primarySharedKey" \
    --output tsv)

LOG_ANALYTICS_CUSTOMER_ID=$(az monitor log-analytics workspace show \
    --resource-group $RESOURCE_GROUP \
    --workspace-name $LOG_ANALYTICS_WORKSPACE \
    --query "customerId" \
    --output tsv)

# Create Container Registry
echo -e "${GREEN}🐳 Creating Azure Container Registry...${NC}"
az acr create --resource-group $RESOURCE_GROUP --name $CONTAINER_REGISTRY --sku Basic --admin-enabled true

# Get ACR login server
ACR_LOGIN_SERVER=$(az acr show --name $CONTAINER_REGISTRY --resource-group $RESOURCE_GROUP --query "loginServer" --output tsv)
echo -e "${GREEN}📝 ACR Login Server: $ACR_LOGIN_SERVER${NC}"

# Login to ACR
echo -e "${GREEN}🔐 Logging into Azure Container Registry...${NC}"
az acr login --name $CONTAINER_REGISTRY

# Create Azure OpenAI environment variables
echo -e "${GREEN}🔐 Setting up Azure OpenAI configuration...${NC}"
read -p "Enter your Azure OpenAI API key: " -s AZURE_OPENAI_API_KEY
echo
read -p "Enter your Azure OpenAI endpoint (e.g., https://your-resource.openai.azure.com/): " AZURE_OPENAI_ENDPOINT
read -p "Enter your Azure OpenAI deployment name (e.g., gpt-35-turbo): " AZURE_OPENAI_DEPLOYMENT_NAME

# Create Container Apps Environment
echo -e "${GREEN}� Creating Container Apps Environment...${NC}"
az containerapp env create \
    --name $CONTAINER_APP_ENV \
    --resource-group $RESOURCE_GROUP \
    --location $LOCATION \
    --logs-workspace-id $LOG_ANALYTICS_CUSTOMER_ID \
    --logs-workspace-key $LOG_ANALYTICS_KEY

# Build and push API image
echo -e "${GREEN}🏗️ Building and pushing API image...${NC}"
cd api
docker build -t $ACR_LOGIN_SERVER/$API_APP_NAME:latest .
docker push $ACR_LOGIN_SERVER/$API_APP_NAME:latest

# Create API App Service
echo -e "${GREEN}🚀 Creating API App Service...${NC}"
az webapp create \
    --resource-group $RESOURCE_GROUP \
    --plan $APP_SERVICE_PLAN \
    --name $API_APP_NAME \
    --deployment-container-image-name $ACR_LOGIN_SERVER/$API_APP_NAME:latest

# Configure API App Service
echo -e "${GREEN}⚙️ Configuring API App Service...${NC}"
az webapp config appsettings set \
    --resource-group $RESOURCE_GROUP \
    --name $API_APP_NAME \
    --settings \
    AZURE_OPENAI_API_KEY="$AZURE_OPENAI_API_KEY" \
    AZURE_OPENAI_ENDPOINT="$AZURE_OPENAI_ENDPOINT" \
    AZURE_OPENAI_DEPLOYMENT_NAME="$AZURE_OPENAI_DEPLOYMENT_NAME" \
    PORT="8080" \
    WEBSITES_PORT="8080"

# Configure container registry credentials for API
echo -e "${GREEN}🔐 Configuring container registry for API...${NC}"
ACR_USERNAME=$(az acr credential show --name $CONTAINER_REGISTRY --query "username" --output tsv)
ACR_PASSWORD=$(az acr credential show --name $CONTAINER_REGISTRY --query "passwords[0].value" --output tsv)

az webapp config container set \
    --resource-group $RESOURCE_GROUP \
    --name $API_APP_NAME \
    --docker-custom-image-name $ACR_LOGIN_SERVER/$API_APP_NAME:latest \
    --docker-registry-server-url "https://$ACR_LOGIN_SERVER" \
    --docker-registry-server-user $ACR_USERNAME \
    --docker-registry-server-password $ACR_PASSWORD

# Get API URL
API_URL="https://$API_APP_NAME.azurewebsites.net"
echo -e "${GREEN}✅ API deployed at: $API_URL${NC}"

# Update web environment with API URL
cd ../web
echo "VITE_API_URL=$API_URL" > .env.production

# Build and push Web image
echo -e "${GREEN}🏗️ Building and pushing Web image...${NC}"
docker build -t $ACR_LOGIN_SERVER/$WEB_APP_NAME:latest .
docker push $ACR_LOGIN_SERVER/$WEB_APP_NAME:latest

# Create Web App Service
echo -e "${GREEN}🚀 Creating Web App Service...${NC}"
az webapp create \
    --resource-group $RESOURCE_GROUP \
    --plan $APP_SERVICE_PLAN \
    --name $WEB_APP_NAME \
    --deployment-container-image-name $ACR_LOGIN_SERVER/$WEB_APP_NAME:latest

# Configure container registry credentials for Web
echo -e "${GREEN}🔐 Configuring container registry for Web...${NC}"
az webapp config container set \
    --resource-group $RESOURCE_GROUP \
    --name $WEB_APP_NAME \
    --docker-custom-image-name $ACR_LOGIN_SERVER/$WEB_APP_NAME:latest \
    --docker-registry-server-url "https://$ACR_LOGIN_SERVER" \
    --docker-registry-server-user $ACR_USERNAME \
    --docker-registry-server-password $ACR_PASSWORD

# Configure Web App Service settings
echo -e "${GREEN}⚙️ Configuring Web App Service...${NC}"
az webapp config appsettings set \
    --resource-group $RESOURCE_GROUP \
    --name $WEB_APP_NAME \
    --settings \
    WEBSITES_PORT="80"

# Get Web URL
WEB_URL="https://$WEB_APP_NAME.azurewebsites.net"

echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo -e "${GREEN}📱 Web App: $WEB_URL${NC}"
echo -e "${GREEN}🔗 API: $API_URL${NC}"
echo ""
echo -e "${YELLOW}📝 Next steps:${NC}"
echo "1. Update CORS settings in your API if needed"
echo "2. Set up custom domain (optional)"
echo "3. Configure Application Insights for monitoring"
echo "4. Set up Azure DevOps or GitHub Actions for CI/CD"
echo "5. Configure scaling rules based on your needs"

# Clean up local Docker images
echo -e "${YELLOW}🧹 Cleaning up local Docker images...${NC}"
docker rmi $ACR_LOGIN_SERVER/$API_APP_NAME:latest || true
docker rmi $ACR_LOGIN_SERVER/$WEB_APP_NAME:latest || true

echo -e "${GREEN}✅ Azure deployment script completed!${NC}"
