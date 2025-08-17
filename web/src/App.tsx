import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface BitcoinData {
  price: number;
  change_24h: number;
  market_cap: number;
  volume_24h: number;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your Bitcoin assistant. Ask me anything about Bitcoin, cryptocurrency, or blockchain technology!",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [bitcoinData, setBitcoinData] = useState<BitcoinData | null>(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

  // Fetch Bitcoin data on component mount
  useState(() => {
    fetch(`${API_BASE_URL}/api/bitcoin`)
      .then((res) => res.json())
      .then((data) => setBitcoinData(data))
      .catch((err) => console.error("Failed to fetch Bitcoin data:", err));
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
      <div className="w-80 bg-white border-r border-gray-200 p-6">
        <h2 className="text-xl font-bold text-orange-600 mb-4">
          ₿ Bitcoin Tracker
        </h2>
        {bitcoinData ? (
          <div className="space-y-4">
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
          <p className="text-gray-500">Loading Bitcoin data...</p>
        )}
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
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.isUser
                    ? "bg-orange-600 text-white"
                    : "bg-white border border-gray-200 text-gray-800"
                }`}
              >
                <p className="text-sm">{message.text}</p>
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
