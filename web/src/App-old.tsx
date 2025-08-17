import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./layout";
import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";
import ChartsPage from "./pages/ChartsPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/charts" element={<ChartsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;

  // Function to render message text with syntax highlighting and markdown
  const renderMessageText = (text: string) => {
    // First split by code blocks to handle them separately
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      // Check if this part is a code block
      const codeBlockMatch = part.match(/^```(\w+)?\n?([\s\S]*?)\n?```$/);

      if (codeBlockMatch) {
        const language = codeBlockMatch[1] || "text";
        const code = codeBlockMatch[2];

        return (
          <div key={index} className="my-2">
            <SyntaxHighlighter
              language={language}
              style={oneDark}
              customStyle={{
                margin: 0,
                borderRadius: "0.375rem",
                fontSize: "0.875rem",
              }}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        );
      }

      // For non-code blocks, process markdown formatting
      return renderMarkdownText(part, index);
    });
  };

  // Function to render markdown formatting
  const renderMarkdownText = (text: string, partIndex: number) => {
    const lines = text.split("\n");

    return lines.map((line, lineIndex) => {
      const elements: React.ReactNode[] = [];
      let currentIndex = 0;

      // Find all markdown patterns in the line
      const markdownPattern = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)/g;
      let match;

      while ((match = markdownPattern.exec(line)) !== null) {
        const [
          fullMatch,
          boldMatch,
          boldText,
          italicMatch,
          italicText,
          codeMatch,
          codeText,
        ] = match;
        const offset = match.index;

        // Add text before the match
        if (offset > currentIndex) {
          elements.push(line.slice(currentIndex, offset));
        }

        // Add the formatted element
        if (boldMatch) {
          elements.push(<strong key={`bold-${offset}`}>{boldText}</strong>);
        } else if (italicMatch) {
          elements.push(<em key={`italic-${offset}`}>{italicText}</em>);
        } else if (codeMatch) {
          elements.push(
            <code
              key={`code-${offset}`}
              className="bg-gray-100 text-gray-800 px-1 py-0.5 rounded text-xs font-mono"
            >
              {codeText}
            </code>
          );
        }

        currentIndex = offset + fullMatch.length;
      }

      // Add remaining text
      if (currentIndex < line.length) {
        elements.push(line.slice(currentIndex));
      }

      // If no markdown was found, just return the original line
      if (elements.length === 0) {
        elements.push(line);
      }

      return (
        <span key={`${partIndex}-${lineIndex}`}>
          {elements}
          {lineIndex < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  // Fetch Bitcoin data on component mount
  useState(() => {
    fetch(`${API_BASE_URL}/api/bitcoin`)
      .then((res) => res.json())
      .then((data) => setBitcoinData(data))
      .catch((err) => console.error("Failed to fetch Bitcoin data:", err));
  });

  // Function to fetch Binance klines data
  const fetchBinanceData = async (
    symbol = "BTCUSDT",
    interval = "1d",
    startDate?: string
  ) => {
    setLoadingBinance(true);
    try {
      let url = `${API_BASE_URL}/api/binance/klines?symbol=${symbol}&interval=${interval}`;
      if (startDate) {
        url += `&startDate=${startDate}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setBinanceData(data);
      } else {
        console.error("Failed to fetch Binance data:", data.error);
      }
    } catch (error) {
      console.error("Failed to fetch Binance data:", error);
    } finally {
      setLoadingBinance(false);
    }
  };

  // Fetch initial Binance data on component mount
  useState(() => {
    fetchBinanceData();
  });

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      text: inputMessage,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: inputMessage }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const botMessage: Message = {
        id: Date.now() + 1,
        text: data.response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now() + 1,
        text: "Sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar with Bitcoin Data */}
      <div className="w-96 bg-white border-r border-gray-200 p-6 overflow-y-auto">
        <h2 className="text-xl font-bold text-orange-600 mb-4">
          ₿ Bitcoin Tracker
        </h2>
        {bitcoinData ? (
          <div className="space-y-4 mb-6">
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Current Price</p>
              <p className="text-2xl font-bold text-orange-600">
                ${bitcoinData.price.toLocaleString()}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-xs text-gray-500">24h Change</p>
                <p
                  className={`font-semibold ${
                    bitcoinData.change_24h >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {bitcoinData.change_24h >= 0 ? "+" : ""}
                  {bitcoinData.change_24h}%
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-xs text-gray-500">Market Cap</p>
                <p className="font-semibold">
                  ${(bitcoinData.market_cap / 1e9).toFixed(1)}B
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-xs text-gray-500">24h Volume</p>
                <p className="font-semibold">
                  ${(bitcoinData.volume_24h / 1e9).toFixed(1)}B
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 mb-6">Loading Bitcoin data...</p>
        )}

        {/* Binance Data Section */}
        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-blue-600">📊 Market Data</h3>
            <Button
              onClick={() => fetchBinanceData()}
              disabled={loadingBinance}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 h-6"
            >
              {loadingBinance ? "Loading..." : "Refresh"}
            </Button>
          </div>

          {loadingBinance ? (
            <p className="text-gray-500">Loading market data...</p>
          ) : binanceData.length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">
                BTC/USDT Recent Candles
              </p>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {binanceData.slice(0, 10).map((candle, index) => {
                  const openPrice = parseFloat(candle[1]);
                  const closePrice = parseFloat(candle[4]);
                  const isGreen = closePrice >= openPrice;
                  const change = ((closePrice - openPrice) / openPrice) * 100;

                  return (
                    <div key={index} className="bg-gray-50 p-2 rounded text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">
                          {new Date(candle[0]).toLocaleDateString()}
                        </span>
                        <span
                          className={`font-semibold ${
                            isGreen ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          ${closePrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-gray-500">
                          H: ${parseFloat(candle[2]).toLocaleString()} L: $
                          {parseFloat(candle[3]).toLocaleString()}
                        </span>
                        <span
                          className={`text-xs ${
                            isGreen ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {change >= 0 ? "+" : ""}
                          {change.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No market data available</p>
          )}
        </div>
      </div>

      {/* Chat Interface */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-2xl font-bold text-gray-800">
            Bitcoin Chat Assistant
          </h1>
          <p className="text-gray-600">
            Ask me anything about Bitcoin and cryptocurrency!
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.isUser ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-2xl px-4 py-2 rounded-lg ${
                  message.isUser
                    ? "bg-orange-600 text-white"
                    : "bg-white border border-gray-200 text-gray-800"
                }`}
              >
                <div className="text-sm">{renderMessageText(message.text)}</div>
                <p
                  className={`text-xs mt-1 ${
                    message.isUser ? "text-orange-200" : "text-gray-500"
                  }`}
                >
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 text-gray-800 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
                <p className="text-sm">Thinking...</p>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex space-x-2">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about Bitcoin, blockchain, or crypto trading..."
              className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              rows={1}
              disabled={isLoading}
            />
            <Button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6"
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
