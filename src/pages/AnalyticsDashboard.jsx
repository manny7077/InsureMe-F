import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  PieChart,
  Pie,
  Cell,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  FileText,
  AlertTriangle,
  Shield,
  Activity,
  RefreshCw,
  Target,
  BarChart3,
  CheckCircle,
  Calendar,
} from "lucide-react"
import api from "@/lib/api"

const COLORS = {
  primary: "#0088FE",
  success: "#00C49F",
  warning: "#FFBB28",
  danger: "#FF8042",
  info: "#8884D8",
  approved: "#10B981",
  pending: "#F59E0B",
  denied: "#EF4444",
 
}

const AnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await api.get("insurer-analytics/")

      setAnalyticsData(response.data)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.response?.data?.error || err.message || "Failed to fetch analytics data"
      setError(errorMessage)
      console.error("Analytics fetch error:", err)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchAnalytics()
  }, [])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0)
  }

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`
  }

  const getGrowthIcon = (growth) => {
    if (growth > 0) return <TrendingUp className="h-4 w-4 text-green-500" />
    if (growth < 0) return <TrendingDown className="h-4 w-4 text-red-500" />
    return <Activity className="h-4 w-4 text-gray-500" />
  }

  const getGrowthColor = (growth) => {
    if (growth > 0) return "text-green-500"
    if (growth < 0) return "text-red-500"
    return "text-gray-500"
  }

  const getRiskColor = (riskScore) => {
    if (riskScore > 15) return "bg-red-500"
    if (riskScore > 10) return "bg-yellow-500"
    return "bg-green-500"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading analytics...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <div className="text-center">
          <h3 className="text-lg font-semibold">Failed to load analytics</h3>
          <p className="text-gray-600">{error}</p>
          <Button onClick={fetchAnalytics} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (!analyticsData) return null

  const { overview, revenue, users, policies, claims, risk, recent_activity } = analyticsData

  // Prepare chart data
  const claimsStatusData = [
    { name: "Approved", value: claims.approved, color: COLORS.approved },
    { name: "Pending", value: claims.pending, color: COLORS.pending },
    { name: "Denied", value: claims.denied, color: COLORS.denied },

  ]

  const policyTypeData = [
    { name: "Premium", value: policies.premium, color: COLORS.primary },
    { name: "Regular", value: policies.regular, color: COLORS.success },
  ]

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
  <div className="flex justify-between items-center">
  <div>
    <h1 className="text-3xl font-bold flex items-center gap-2">
      <BarChart3 className="h-8 w-8 text-primary" />
      Insurer Analytics Dashboard
    </h1>

    <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
      Last updated: {lastUpdated.toLocaleString()}
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 font-medium">
        {/* Pulsing dot */}
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        Live Data
      </span>
    </p>
  </div>

  <Button
    onClick={fetchAnalytics}
    variant="outline"
    className="flex items-center gap-2"
  >
    <RefreshCw className="h-4 w-4" />
    Refresh Data
  </Button>
</div>


      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(revenue.total)}</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground mt-1">
              {getGrowthIcon(revenue.growth)}
              <span className={getGrowthColor(revenue.growth)}>{formatPercentage(revenue.growth)} from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active User Rate</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatPercentage(users.active_rate)}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {users.active.toLocaleString()} of {users.total.toLocaleString()} users
            </div>
          </CardContent>
        </Card>

        <Card className="">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Claim Rate</CardTitle>
            <FileText className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatPercentage(claims.claim_rate)}</div>
            <div className="text-xs text-muted-foreground mt-1">{claims.total.toLocaleString()} total claims</div>
          </CardContent>
        </Card>

        <Card className="">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
            <Target className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overview.profit_margin > 0 ? "text-green-600" : "text-red-600"}`}>
              {formatPercentage(overview.profit_margin)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{formatCurrency(overview.profit)} net profit</div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Active Policies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{policies.active.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">{policies.total.toLocaleString()} total policies</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Approval Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatPercentage(claims.approval_rate)}</div>
            <div className="text-xs text-muted-foreground">{claims.approved.toLocaleString()} approved claims</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Loss Ratio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatPercentage(overview.loss_ratio)}</div>
            <div className="text-xs text-muted-foreground">Claims vs Premiums</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Avg Processing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{claims.avg_processing_days.toFixed(1)} days</div>
            <div className="text-xs text-muted-foreground">Claim processing time</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Financial
          </TabsTrigger>
          <TabsTrigger value="claims" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Claims
          </TabsTrigger>
          <TabsTrigger value="policies" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Policies
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Performance Metrics</CardTitle>
                <CardDescription>Key performance indicators overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Active User Rate</span>
                    <span className="text-sm font-medium">{formatPercentage(users.active_rate)}</span>
                  </div>
                  <Progress value={users.active_rate} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Claim Rate</span>
                    <span className="text-sm font-medium">{formatPercentage(claims.claim_rate)}</span>
                  </div>
                  <Progress value={claims.claim_rate} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Loss Ratio</span>
                    <span className="text-sm font-medium">{formatPercentage(overview.loss_ratio)}</span>
                  </div>
                  <Progress value={overview.loss_ratio} className="h-2" />
                  {overview.loss_ratio > 80 && (
                    <div className="flex items-center gap-1 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      High risk - monitor closely
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Approval Rate</span>
                    <span className="text-sm font-medium">{formatPercentage(claims.approval_rate)}</span>
                  </div>
                  <Progress value={claims.approval_rate} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
  <CardHeader>
    <CardTitle>Recent Activity</CardTitle>
    <CardDescription>Last 30 days activity summary</CardDescription>
  </CardHeader>
  <CardContent className="space-y-4">
    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-blue-500" />
        <span className="font-medium">New Users</span>
      </div>
      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
        {recent_activity.signups}
      </span>
    </div>

    <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/30">
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-green-500" />
        <span className="font-medium">New Policies</span>
      </div>
      <span className="text-lg font-bold text-green-600 dark:text-green-400">
        {recent_activity.policies}
      </span>
    </div>

    <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-900/30">
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-orange-500" />
        <span className="font-medium">New Claims</span>
      </div>
      <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
        {recent_activity.claims}
      </span>
    </div>

    <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50 dark:bg-purple-900/30">
      <div className="flex items-center gap-2">
        <DollarSign className="h-4 w-4 text-purple-500" />
        <span className="font-medium">Revenue Growth</span>
      </div>
      <span
        className={`text-lg font-bold ${getGrowthColor(revenue.growth)}`}
      >
        {formatPercentage(revenue.growth)}
      </span>
    </div>
  </CardContent>
</Card>

          </div>
        </TabsContent>

        {/* Financial Tab */}
        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
  <CardHeader>
    <CardTitle>Revenue vs Payouts Trend</CardTitle>
    <CardDescription>Monthly financial performance</CardDescription>
  </CardHeader>
  <CardContent>
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={revenue.monthly_trend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />

        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{
            backgroundColor: "hsl(var(--card))", // same as your card background
            border: "1px solid hsl(var(--border))",
            borderRadius: "0.5rem",
          }}
     
    
        />

        <Legend />
        <Area
          type="monotone"
          dataKey="revenue"
          fill={COLORS.success}
          stroke={COLORS.success}
          name="Revenue"
          fillOpacity={0.3}
        />
        <Line
          type="monotone"
          dataKey="payouts"
          stroke={COLORS.danger}
          name="Payouts"
          strokeWidth={2}
        />
      </ComposedChart>
    </ResponsiveContainer>
  </CardContent>
</Card>


            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
                <CardDescription>Key financial metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(revenue.total)}</div>
                    <div className="text-sm text-green-700">Total Revenue</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{formatCurrency(claims.total_payouts)}</div>
                    <div className="text-sm text-red-700">Total Payouts</div>
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className={`text-3xl font-bold ${overview.profit > 0 ? "text-blue-600" : "text-red-600"}`}>
                    {formatCurrency(overview.profit)}
                  </div>
                  <div className="text-sm text-blue-700">Net Profit</div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">ARPU (Average Revenue Per User)</span>
                    <span className="text-sm font-medium">{formatCurrency(revenue.arpu)}</span>
                  </div>
                  {/* <div className="flex justify-between">
                    <span className="text-sm">Customer LTV</span>
                    <span className="text-sm font-medium">{formatCurrency(users.customer_ltv)}</span>
                  </div> */}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Claims Tab */}
        <TabsContent value="claims" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Claims Status Distribution</CardTitle>
                <CardDescription>Breakdown of claims by status</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={claimsStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {claimsStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Claims Performance</CardTitle>
                <CardDescription>Key claims metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-xl text-gray-600 font-bold">{claims.total.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Total Claims</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">{formatPercentage(claims.approval_rate)}</div>
                    <div className="text-sm text-green-700">Approval Rate</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Claim Amount</span>
                    <span className="text-sm font-medium">{formatCurrency(claims.avg_claim_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Payout</span>
                    <span className="text-sm font-medium">{formatCurrency(claims.avg_payout_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Processing Time</span>
                    <span className="text-sm font-medium">{claims.avg_processing_days.toFixed(1)} days</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Policies Tab */}
        <TabsContent value="policies" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Policy Type Distribution</CardTitle>
                <CardDescription>Premium vs Regular policies</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={policyTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent, value }) =>
                        `${name}: ${value.toLocaleString()} (${(percent * 100).toFixed(0)}%)`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {policyTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value.toLocaleString(), "Policies"]} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Policies</CardTitle>
                <CardDescription>Ranked by revenue generation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {policies.top_performing.slice(0, 5).map((policy, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 border rounded-lg dark:hover:bg-input/50"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{policy.name}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          <Users className="h-3 w-3" />
                          {policy.subscribers} subscribers
                          <span className="text-gray-300">•</span>
                          <span>{policy.category}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{formatCurrency(policy.revenue)}</div>
                        <Badge variant="secondary" className="text-xs">
                          #{index + 1}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Risk Alert */}
      {overview.loss_ratio > 80 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>High Risk Alert:</strong> Loss ratio is {formatPercentage(overview.loss_ratio)}, which exceeds the
            recommended threshold of 80%. Consider reviewing claim approval processes and policy pricing strategies.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

export default AnalyticsDashboard
