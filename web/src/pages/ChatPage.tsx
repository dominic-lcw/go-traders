import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Send, Bot, User, TrendingUp, TrendingDown } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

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

interface BinanceKlineData {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
  quoteAssetVolume: string;
  numberOfTrades: number;
  takerBuyBaseAssetVolume: string;
  takerBuyQuoteAssetVolume: string;
  ignore: string;
}

// Type for the raw array format from Binance API
type BinanceKlineArray = [
  number, // 0: openTime
  string, // 1: open
  string, // 2: high
  string, // 3: low
  string, // 4: close
  string, // 5: volume
  number, // 6: closeTime
  string, // 7: quoteAssetVolume
  number, // 8: numberOfTrades
  string, // 9: takerBuyBaseAssetVolume
  string, // 10: takerBuyQuoteAssetVolume
  string // 11: ignore
];

// Component for rendering message content with markdown support
const MessageContent = ({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) => {
  if (isUser) {
    // Render user messages as plain text
    return <p className="text-sm whitespace-pre-wrap">{text}</p>;
  }

  // Render bot messages with markdown support
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match;

            if (isInline) {
              return (
                <code
                  className="bg-muted px-1 py-0.5 rounded text-sm"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <SyntaxHighlighter
                style={oneDark as any}
                language={match[1]}
                PreTag="div"
                customStyle={{
                  margin: 0,
                  borderRadius: "0.375rem",
                  fontSize: "0.875rem",
                }}
                {...props}
              >
                {String(children).replace(/\n$/, "")}
              </SyntaxHighlighter>
            );
          },
          h1: ({ children }) => (
            <h1 className="text-lg font-bold mb-2">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-semibold mb-2">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-medium mb-1">{children}</h3>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside mb-2 space-y-1">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="text-sm">{children}</li>,
          p: ({ children }) => (
            <p className="text-sm mb-2 last:mb-0">{children}</p>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-muted-foreground/20 pl-4 py-2 my-2 italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="border-collapse border border-muted-foreground/20 text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-muted-foreground/20 px-2 py-1 bg-muted font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-muted-foreground/20 px-2 py-1">
              {children}
            </td>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

export default function ChatPage() {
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
  const [binanceData, setBinanceData] = useState<any[]>([]);
  const [loadingBinance, setLoadingBinance] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

  // Fetch Bitcoin data
  const fetchBitcoinData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/bitcoin`);
      if (response.ok) {
        const data = await response.json();
        setBitcoinData(data);
      }
    } catch (error) {
      console.error("Error fetching Bitcoin data:", error);
    }
  };

  // Fetch Binance market data
  const fetchBinanceData = async () => {
    setLoadingBinance(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/binance/klines?symbol=BTCUSDT&interval=5m`
      );
      if (response.ok) {
        const data = await response.json();
        console.log("Binance data received:", data); // Debug log

        // Check if data is an array of arrays (Binance format)
        if (Array.isArray(data) && data.length > 0) {
          // Convert array format to object format
          const convertedData: BinanceKlineData[] = data.map(
            (klineArray: BinanceKlineArray) => ({
              openTime: klineArray[0],
              open: klineArray[1],
              high: klineArray[2],
              low: klineArray[3],
              close: klineArray[4],
              volume: klineArray[5],
              closeTime: klineArray[6],
              quoteAssetVolume: klineArray[7],
              numberOfTrades: klineArray[8],
              takerBuyBaseAssetVolume: klineArray[9],
              takerBuyQuoteAssetVolume: klineArray[10],
              ignore: klineArray[11],
            })
          );

          setBinanceData(convertedData.slice(0, 20)); // Show last 20 entries
        } else {
          console.warn("Invalid Binance data format:", data);
          setBinanceData([]);
        }
      } else {
        console.error(
          "Failed to fetch Binance data:",
          response.status,
          response.statusText
        );
      }
    } catch (error) {
      console.error("Error fetching Binance data:", error);
      setBinanceData([]);
    } finally {
      setLoadingBinance(false);
    }
  };

  // Send message to chatbot
  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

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

      if (response.ok) {
        const data = await response.json();
        const botMessage: Message = {
          id: Date.now() + 1,
          text: data.response,
          isUser: false,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error("Failed to get response");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble connecting right now. Please try again later.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBitcoinData();
    fetchBinanceData();

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchBitcoinData();
      fetchBinanceData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price: string | number) => {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    if (isNaN(numPrice) || numPrice === null || numPrice === undefined) {
      return "0.00";
    }
    return numPrice.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatTime = (timestamp: number | string) => {
    const numTimestamp =
      typeof timestamp === "string" ? parseInt(timestamp) : timestamp;
    if (
      isNaN(numTimestamp) ||
      numTimestamp === null ||
      numTimestamp === undefined
    ) {
      return "Invalid Date";
    }
    const date = new Date(numTimestamp);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    return date.toLocaleTimeString();
  };

  const getPriceChange = (open: string | number, close: string | number) => {
    const openPrice = typeof open === "string" ? parseFloat(open) : open;
    const closePrice = typeof close === "string" ? parseFloat(close) : close;

    if (isNaN(openPrice) || isNaN(closePrice) || openPrice === 0) {
      return 0;
    }

    const change = ((closePrice - openPrice) / openPrice) * 100;
    return isNaN(change) ? 0 : change;
  };

  return (
    <div className="flex-1 flex h-screen">
      {/* Chat Section */}
      <div className="flex-1 flex flex-col">
        <div className="border-b p-4">
          <h1 className="text-2xl font-bold">AI Trading Assistant</h1>
          <p className="text-muted-foreground">
            Get personalized trading advice and market insights
          </p>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!message.isUser && (
                  <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border bg-background shadow">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <Card
                  className={`max-w-[80%] ${
                    message.isUser ? "bg-primary text-primary-foreground" : ""
                  }`}
                >
                  <CardContent className="p-3">
                    <MessageContent
                      text={message.text}
                      isUser={message.isUser}
                    />
                    <p
                      className={`text-xs mt-1 ${
                        message.isUser
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </CardContent>
                </Card>
                {message.isUser && (
                  <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border bg-background shadow">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border bg-background shadow">
                  <Bot className="h-4 w-4" />
                </div>
                <Card>
                  <CardContent className="p-3">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Textarea
              placeholder="Ask me about trading strategies, market analysis, or crypto insights..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
              className="resize-none"
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Market Data Sidebar */}
      <div className="w-80 border-l bg-muted/50">
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-4">Market Data</h2>

          {/* Binance Klines Data */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Price Action</CardTitle>
              <CardDescription>Last 20 5-minute intervals</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ScrollArea className="h-64">
                {loadingBinance ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-sm text-muted-foreground">
                      Loading...
                    </div>
                  </div>
                ) : binanceData.length === 0 ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-sm text-muted-foreground">
                      No market data available
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {binanceData
                      .map((kline: BinanceKlineData, index) => {
                        // Validate kline data before processing
                        if (
                          !kline ||
                          !kline.openTime ||
                          !kline.open ||
                          !kline.close
                        ) {
                          return null;
                        }

                        const change = getPriceChange(kline.open, kline.close);
                        return (
                          <div
                            key={kline.openTime || index}
                            className="flex items-center justify-between text-xs"
                          >
                            <div className="text-muted-foreground">
                              {formatTime(kline.openTime)}
                            </div>
                            <div className="flex items-center gap-2">
                              <span>${formatPrice(kline.close)}</span>
                              <Badge
                                variant={
                                  change >= 0 ? "default" : "destructive"
                                }
                                className="text-xs px-1 py-0"
                              >
                                {change >= 0 ? "+" : ""}
                                {change.toFixed(2)}%
                              </Badge>
                            </div>
                          </div>
                        );
                      })
                      .filter(Boolean)}
                  </div>
                )}
              </ScrollArea>
              <div className="mt-4">
                <Button
                  onClick={fetchBinanceData}
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={loadingBinance}
                >
                  Refresh Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
