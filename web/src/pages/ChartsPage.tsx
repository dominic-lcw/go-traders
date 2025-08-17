import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  BarChart3,
  LineChart,
  Activity,
  RefreshCw,
} from "lucide-react";

export default function ChartsPage() {
  return (
    <div className="w-full max-w-none space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Analysis</h1>
          <p className="text-muted-foreground">
            Advanced charts and technical analysis tools for cryptocurrency
            trading.
          </p>
        </div>
        <Button variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Data
        </Button>
      </div>

      {/* Chart Controls */}
      <div className="flex items-center space-x-2">
        <Badge variant="default">BTC/USDT</Badge>
        <Badge variant="outline">ETH/USDT</Badge>
        <Badge variant="outline">BNB/USDT</Badge>
        <Badge variant="outline">ADA/USDT</Badge>
      </div>

      {/* Main Chart Area */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        {/* Primary Chart */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5" />
              Price Chart
            </CardTitle>
            <CardDescription>
              Bitcoin (BTC) price movement over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-96 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <div className="text-center space-y-2">
                <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-semibold text-muted-foreground">
                  Chart Coming Soon
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Advanced charting functionality will be implemented here. This
                  will include candlestick charts, technical indicators, and
                  drawing tools.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Indicators */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Technical Indicators
              <Badge variant="destructive" className="ml-2 text-xs">
                DEMO DATA
              </Badge>
            </CardTitle>
            <CardDescription>
              Key trading signals and metrics
              <br />
              <span className="text-orange-600 font-medium text-sm">
                ⚠️ This is simulated data for demonstration purposes only
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">RSI (14)</span>
                  <span className="font-medium">52.3</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: "52.3%" }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">MACD</span>
                  <span className="font-medium text-green-600">+127.5</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Bullish crossover
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Volume</span>
                  <span className="font-medium">High</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Above 20-day average
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Support</span>
                  <span className="font-medium">$43,250</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Resistance</span>
                  <span className="font-medium">$47,800</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Volume Analysis
            </CardTitle>
            <CardDescription>
              Trading volume trends and patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <div className="text-center space-y-2">
                <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Volume chart placeholder
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Market Depth
            </CardTitle>
            <CardDescription>Order book visualization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <div className="text-center space-y-2">
                <Activity className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Depth chart placeholder
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trading Signals */}
      <Card>
        <CardHeader>
          <CardTitle>AI Trading Signals</CardTitle>
          <CardDescription>
            Machine learning powered trading recommendations based on technical
            analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">BTC/USDT - Long Signal</p>
                  <p className="text-sm text-muted-foreground">
                    RSI oversold, bullish divergence detected
                  </p>
                </div>
              </div>
              <Badge variant="default">Strong Buy</Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div>
                  <p className="font-medium">ETH/USDT - Neutral</p>
                  <p className="text-sm text-muted-foreground">
                    Consolidation pattern, waiting for breakout
                  </p>
                </div>
              </div>
              <Badge variant="outline">Hold</Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <div>
                  <p className="font-medium">ADA/USDT - Short Signal</p>
                  <p className="text-sm text-muted-foreground">
                    Breaking below support, bearish momentum
                  </p>
                </div>
              </div>
              <Badge variant="destructive">Sell</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
