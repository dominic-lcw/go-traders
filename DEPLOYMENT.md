# Bitcoin Chatbot - Deployment Guide

A full-stack Bitcoin chatbot application with React frontend and Go backend, deployed on Google Cloud Run.

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Go + Gin + OpenAI API
- **Deployment**: Google Cloud Run (containerized)
- **AI**: OpenAI GPT for Bitcoin/crypto expertise

## 🚀 Quick Deployment

### Prerequisites

1. **Google Cloud Account** with billing enabled
2. **OpenAI API Key** from [OpenAI Platform](https://platform.openai.com/api-keys)
3. **Google Cloud CLI** installed locally
4. **Docker** installed locally

### Step 1: Set up Google Cloud Project

```bash
# Create a new project (or use existing)
gcloud projects create your-bitcoin-chatbot-project
gcloud config set project your-bitcoin-chatbot-project

# Enable billing for your project (required for Cloud Run)
# Do this in the Google Cloud Console
```

### Step 2: Configure Environment

```bash
# Copy environment templates
cp api/.env.example api/.env
cp web/.env.example web/.env

# Edit api/.env and add your OpenAI API key
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=8080

# Edit web/.env for local development
VITE_API_URL=http://localhost:8080
```

### Step 3: Local Development

```bash
# Start the Go API
cd api
go mod tidy
go run main.go

# In a new terminal, start the React app
cd web
pnpm install
pnpm dev
```

Visit `http://localhost:5173` to test locally.

### Step 4: Deploy to Google Cloud

```bash
# Update the PROJECT_ID in deploy.sh
vim deploy.sh  # Change "your-gcp-project-id" to your actual project ID

# Run deployment script
./deploy.sh
```

The script will:

- Enable required Google Cloud APIs
- Create secrets for your OpenAI API key
- Build and deploy both services to Cloud Run
- Provide you with the final URLs

## 🔧 Manual Deployment Steps

If you prefer manual deployment:

### Deploy API Service

```bash
cd api

# Build and push to Container Registry
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/bitcoin-chatbot-api

# Create OpenAI API key secret
echo "your-openai-api-key" | gcloud secrets create openai-api-key --data-file=-

# Deploy to Cloud Run
gcloud run deploy bitcoin-chatbot-api \
  --image gcr.io/YOUR_PROJECT_ID/bitcoin-chatbot-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets OPENAI_API_KEY=openai-api-key:latest \
  --memory 512Mi \
  --cpu 1
```

### Deploy Web Service

```bash
cd web

# Update environment with API URL
echo "VITE_API_URL=https://your-api-url.run.app" > .env.production

# Build and push to Container Registry
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/bitcoin-chatbot-web

# Deploy to Cloud Run
gcloud run deploy bitcoin-chatbot-web \
  --image gcr.io/YOUR_PROJECT_ID/bitcoin-chatbot-web \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 256Mi \
  --cpu 1
```

## 🔄 CI/CD with GitHub Actions

Set up automated deployments:

1. **Create GitHub Secrets**:

   - `GCP_PROJECT_ID`: Your Google Cloud project ID
   - `GCP_SA_KEY`: Service account key (JSON) with Cloud Run and Container Registry permissions
   - `OPENAI_API_KEY`: Your OpenAI API key

2. **Push to main branch** to trigger automatic deployment

## 🛡️ Security Considerations

- OpenAI API key is stored in Google Secret Manager
- CORS is configured for your domains
- Nginx security headers are set
- Container images use minimal base images

## 💰 Cost Estimation

**Google Cloud Run** (Pay-per-use):

- API service: ~$5-20/month for moderate usage
- Web service: ~$2-10/month for moderate usage
- Total: **~$7-30/month**

**OpenAI API**:

- Depends on usage, typically $10-50/month for moderate use

## 🔍 Monitoring

Monitor your deployment:

```bash
# View logs
gcloud logs tail --follow --format="value(timestamp,resource.labels.service_name,textPayload)"

# Check service status
gcloud run services list
```

## 🐛 Troubleshooting

### Common Issues

1. **API Key not working**: Check Secret Manager configuration
2. **CORS errors**: Update CORS origins in `api/main.go`
3. **Build failures**: Check Dockerfile and build logs
4. **Environment variables**: Ensure proper `.env` configuration

### Debug Commands

```bash
# Check service logs
gcloud logs read --service=bitcoin-chatbot-api --limit=50

# Describe service configuration
gcloud run services describe bitcoin-chatbot-api --region=us-central1
```

## 🚀 Next Steps

1. **Custom Domain**: Set up custom domain in Cloud Run
2. **CDN**: Add Cloud CDN for better performance
3. **Monitoring**: Set up proper monitoring and alerting
4. **Database**: Add database for chat history
5. **Authentication**: Implement user authentication
6. **Rate Limiting**: Add rate limiting for API calls

## 📝 API Endpoints

- `GET /health` - Health check
- `GET /api/bitcoin` - Get Bitcoin price data
- `POST /api/chat` - Chat with AI assistant

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.
