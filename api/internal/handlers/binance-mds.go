package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"

	"github.com/gin-gonic/gin"
)

// Proxy for https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints#klinecandlestick-data
func BinanceKlines(c *gin.Context) {

	symbol := c.Query("symbol")
	interval := c.Query("interval")

	if symbol == "" || interval == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "symbol and interval are required"})
		return
	}

	q := url.Values{}
	q.Add("symbol", symbol)
	q.Add("interval", interval)

	if startDate := c.Query("startDate"); startDate != "" {
		startTime, err := convertYYYYMMDDToTimestamp(startDate)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "startDate is invalid"})
			return
		}
		q.Add("startTime", startTime)
	}

	// Hit the API
	url := "https://api.binance.com/api/v3/klines?" + q.Encode()

	resp, err := http.Get(url)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)

	var data [][]interface{}

	err = json.Unmarshal(body, &data)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unmarshal response body"})
		return
	}

	// for i := range data {
	// 	if len(data[i]) > 0 {
	// 		ts, ok := data[i][0].(float64)
	// 		if ok {
	// 			t := time.UnixMilli(int64(ts))
	// 			data[i][0] = t.Format("2006-01-02 15:04:05")
	// 			data[i][6] = t.Format("2006-01-02 15:04:05")
	// 		}
	// 	}
	// }

	// // Marshal the modified data back to JSON
	// modifiedBody, err := json.Marshal(data)
	// if err != nil {
	// 	c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to marshal modified data"})
	// 	return
	// }

	c.Data(resp.StatusCode, "application/json", body)
}

// convertYYYYMMDDToTimestamp converts a date string in YYYYMMDD format to a Unix timestamp in milliseconds (string)
func convertYYYYMMDDToTimestamp(dateStr string) (string, error) {

	if len(dateStr) != 8 {
		return "", fmt.Errorf("date must be in YYYYMMDD format")
	}
	t, err := time.Parse("20060102", dateStr)

	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%d", t.UnixMilli()-8*60*60*1000), nil
}
