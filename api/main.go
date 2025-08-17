package main

import (
	"bitcoin-chatbot-api/azopenai"
	"bitcoin-chatbot-api/internal/handlers"
	"context"
	"log"
	"net/http"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/openai/openai-go"
)

type ChatRequest struct {
	Message string `json:"message" binding:"required"`
}

type ChatResponse struct {
	Response string `json:"response"`
	Error    string `json:"error,omitempty"`
}

type BitcoinData struct {
	Price     float64 `json:"price"`
	Change24h float64 `json:"change_24h"`
	MarketCap float64 `json:"market_cap"`
	Volume24h float64 `json:"volume_24h"`
}

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Initialize Gin router
	r := gin.Default()

	// Configure CORS
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173", "http://localhost:5174", "https://*.run.app"} // Vite dev + Cloud Run
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	r.Use(cors.New(config))

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// Bitcoin data endpoint (mock data for now)
	r.GET("/api/bitcoin", func(c *gin.Context) {
		// In production, you'd fetch from CoinGecko, CoinMarketCap, etc.
		data := BitcoinData{
			Price:     45000.00,
			Change24h: 2.5,
			MarketCap: 875000000000,
			Volume24h: 25000000000,
		}
		c.JSON(http.StatusOK, data)
	})

	// Binance Klines/Candlestick data endpoint
	r.GET("/api/binance/klines", handlers.BinanceKlines)

	// Chat endpoint
	r.POST("/api/chat", handleChat)

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

func handleChat(c *gin.Context) {
	var req ChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ChatResponse{
			Error: "Invalid request format",
		})
		return
	}

	// Get Azure OpenAI configuration from environment variables
	endpoint, err := azopenai.GetRequiredEnvVar("AZURE_OPENAI_ENDPOINT")
	if err != nil {
		log.Printf("Azure OpenAI endpoint error: %v", err)
		c.JSON(http.StatusInternalServerError, ChatResponse{
			Error: "Azure OpenAI endpoint not configured",
		})
		return
	}

	// Try to create client with API key first, then fall back to token auth
	var client *openai.Client
	apiKey := os.Getenv("AZURE_OPENAI_API_KEY")
	apiVersion := os.Getenv("AZURE_OPENAI_API_VERSION")

	if apiKey != "" {
		// Use API key authentication
		client, err = azopenai.CreateOpenAIClientWithKey(endpoint, apiKey, apiVersion)
		if err != nil {
			log.Printf("Failed to create Azure OpenAI client with API key: %v", err)
			c.JSON(http.StatusInternalServerError, ChatResponse{
				Error: "Failed to initialize Azure OpenAI client",
			})
			return
		}
	} else {
		// Use Azure AD token authentication
		client, err = azopenai.CreateOpenAIClientWithToken(endpoint, apiVersion)
		if err != nil {
			log.Printf("Failed to create Azure OpenAI client with token: %v", err)
			c.JSON(http.StatusInternalServerError, ChatResponse{
				Error: "Failed to initialize Azure OpenAI client",
			})
			return
		}
	}

	// Get deployment name for the model
	deploymentName := os.Getenv("AZURE_OPENAI_DEPLOYMENT_NAME")
	if deploymentName == "" {
		deploymentName = "gpt-35-turbo" // Default deployment name
	}

	// Create chat completion request
	messages := []openai.ChatCompletionMessageParamUnion{
		openai.SystemMessage(`You are a helpful Bitcoin and cryptocurrency expert. You provide accurate, up-to-date information about Bitcoin, blockchain technology, trading, and related topics. Keep responses informative but concise. Always remind users that cryptocurrency investments carry risks and they should do their own research.`),
		openai.UserMessage(req.Message),
	}

	chatRequest := openai.ChatCompletionNewParams{
		Messages:  messages,
		Model:     deploymentName,
		MaxTokens: openai.Int(500),
	}

	// Call Azure OpenAI
	resp, err := client.Chat.Completions.New(context.Background(), chatRequest)
	if err != nil {
		log.Printf("Azure OpenAI API error: %v", err)
		c.JSON(http.StatusInternalServerError, ChatResponse{
			Error: "Failed to generate response",
		})
		return
	}

	if len(resp.Choices) == 0 {
		c.JSON(http.StatusInternalServerError, ChatResponse{
			Error: "No response generated",
		})
		return
	}

	c.JSON(http.StatusOK, ChatResponse{
		Response: resp.Choices[0].Message.Content,
	})
}
