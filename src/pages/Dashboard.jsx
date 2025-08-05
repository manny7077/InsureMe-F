"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShieldCheck, FileText, Activity, CreditCard, AlertCircle, ArrowRight, Shield } from "lucide-react"
import api from "@/lib/api"

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [transactionData, setTransactionData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        const [summaryRes, txRes] = await Promise.all([api.get("dashboard/summary/"), api.get("recent-transactions/")])
        setSummary(summaryRes.data)
        // Handle both array and object response structures
        setTransactionData(txRes.data)
      } catch (err) {
        console.error("Error loading dashboard data", err)
        setError("Failed to load dashboard data. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Get last 4 transactions for display
  const recentTransactions = Array.isArray(transactionData)
    ? transactionData.slice(0, 4)
    : transactionData?.transactions?.slice(0, 4) || []

  const getTypeBadge = (type) => {
    switch (type) {
      case "Policy Payment":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 text-xs">
            Policy
          </Badge>
        )
      case "Claim Payment":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 text-xs">
            Claim
          </Badge>
        )
      case "Refund":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs">
            Refund
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {type}
          </Badge>
        )
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's a quick overview of your insurance activity.</p>
          </header>
          <Alert className="border-destructive/50 bg-destructive/10">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-destructive">{error}</AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header Section */}
      <header className="mb-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's a quick overview of your insurance activity.</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Stats Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Active Policies</CardTitle>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16 mb-1" />
              ) : (
                <div className="text-2xl font-bold text-card-foreground">{summary?.active_policies ?? "-"}</div>
              )}
              <p className="text-xs text-muted-foreground">you joined this year</p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Total Claims</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16 mb-1" />
              ) : (
                <div className="text-2xl font-bold text-card-foreground">{summary?.total_claims ?? "-"}</div>
              )}
              <p className="text-xs text-muted-foreground">submitted to date</p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Pending Claims</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16 mb-1" />
              ) : (
                <div className="text-2xl font-bold text-card-foreground">{summary?.pending_claims ?? "-"}</div>
              )}
              <p className="text-xs text-muted-foreground">awaiting approval</p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Total Paid</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24 mb-1" />
              ) : (
                <div className="text-2xl font-bold text-card-foreground">
                  GHS {summary?.total_paid?.toLocaleString() ?? "-"}
                </div>
              )}
              <p className="text-xs text-muted-foreground">paid this year</p>
            </CardContent>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Claims Overview */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-card-foreground">Claims Overview</CardTitle>
              <p className="text-sm text-muted-foreground">Track your claims performance</p>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg bg-muted/20">
                <div className="text-center">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="font-medium">Claims Chart Coming Soon</p>
                  <p className="text-xs mt-1">Visual analytics will be displayed here</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Column - Recent Transactions */}
          <Card className="border-border bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-card-foreground">Recent Transactions</CardTitle>
                  <p className="text-sm text-muted-foreground">Your latest payments</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/dashboard/transactions")}
                  className="flex items-center gap-2"
                >
                  View All
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : recentTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground font-medium">No recent transactions</p>
                  <p className="text-xs text-muted-foreground mt-1">Your payment history will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentTransactions.map((tx, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {tx.policy_name
                            ?.split(" ")
                            .map((word) => word[0])
                            .join("")
                            .toUpperCase() || "TX"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium leading-none text-card-foreground">{tx.policy_name}</p>
                          {getTypeBadge(tx.type)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>
                            {new Date(tx.timestamp).toLocaleDateString("en-GB", {
                              month: "short",
                              day: "numeric",
                              year: "numeric"
                            })}
                          </span>
                  
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-card-foreground">GHS {tx.amount}</p>
                      </div>
                    </div>
                  ))}

                  
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
