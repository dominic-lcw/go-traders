import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Settings, Bell, Shield, Database } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your trading preferences and account settings.
        </p>
      </div>

      <div className="grid gap-6">
        {/* API Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              API Configuration
            </CardTitle>
            <CardDescription>
              Configure your API endpoints and keys for trading data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="api-url">API Base URL</Label>
              <Input
                id="api-url"
                placeholder="http://localhost:8080"
                defaultValue={
                  import.meta.env.VITE_API_URL || "http://localhost:8080"
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="binance-key">Binance API Key</Label>
              <Input
                id="binance-key"
                type="password"
                placeholder="Enter your Binance API key"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="binance-secret">Binance Secret Key</Label>
              <Input
                id="binance-secret"
                type="password"
                placeholder="Enter your Binance secret key"
              />
            </div>
            <Button>Save API Settings</Button>
          </CardContent>
        </Card>

        {/* Trading Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Trading Preferences
            </CardTitle>
            <CardDescription>
              Customize your trading experience and risk management.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="default-pair">Default Trading Pair</Label>
              <Input
                id="default-pair"
                placeholder="BTC/USDT"
                defaultValue="BTC/USDT"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="risk-level">Risk Level</Label>
              <div className="flex gap-2">
                <Badge variant="outline">Conservative</Badge>
                <Badge variant="default">Moderate</Badge>
                <Badge variant="outline">Aggressive</Badge>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="auto-refresh">
                Auto Refresh Interval (seconds)
              </Label>
              <Input
                id="auto-refresh"
                type="number"
                placeholder="30"
                defaultValue="30"
              />
            </div>
            <Button>Save Preferences</Button>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Configure alerts and notification preferences.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Price Alerts</p>
                <p className="text-sm text-muted-foreground">
                  Get notified when prices hit your targets
                </p>
              </div>
              <Button variant="outline" size="sm">
                Configure
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Trading Signals</p>
                <p className="text-sm text-muted-foreground">
                  AI-powered trading recommendations
                </p>
              </div>
              <Button variant="outline" size="sm">
                Configure
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Market News</p>
                <p className="text-sm text-muted-foreground">
                  Important market updates and news
                </p>
              </div>
              <Button variant="outline" size="sm">
                Configure
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account & Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Account & Security
            </CardTitle>
            <CardDescription>
              Manage your account security and profile settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" placeholder="Enter your username" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="Enter your email" />
            </div>
            <Separator />
            <div className="space-y-2">
              <Button variant="outline" className="w-full">
                Change Password
              </Button>
              <Button variant="outline" className="w-full">
                Enable 2FA
              </Button>
              <Button variant="outline" className="w-full">
                Download Account Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
