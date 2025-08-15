"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Pagination } from "@/components/ui/pagination"
import {
  ArrowLeft,
  AlertCircle,
  Calendar,
  Filter,
  Search,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  CreditCard,
  Shield,
} from "lucide-react"

export default function Transactions() {
  const [transactionData, setTransactionData] = useState(null)
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [directionFilter, setDirectionFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const navigate = useNavigate()
  const [apiResponse, setApiResponse] = useState(null)

  useEffect(() => {
    async function fetchTransactions() {
      try {
        setError(null)
        const res = await api.get("/recent-transactions/")
        const transactionList = Array.isArray(res.data) ? res.data : res.data.transactions || []
        setTransactionData(transactionList)
        setFilteredTransactions(transactionList)
        setApiResponse(res.data)
      } catch (err) {
        console.error("Failed to fetch transactions", err)
        setError("Failed to load transactions. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchTransactions()
  }, [])

  const getTransactionDirection = (type) => {
    switch (type) {
      case "Policy Payment":
        return "outgoing"
      case "Claim Payout":
        return "incoming"
      case "Refund":
        return "incoming"
      default:
        return "outgoing"
    }
  }

  useEffect(() => {
    if (!transactionData) {
      setFilteredTransactions([])
      return
    }

    let filtered = transactionData

    if (searchQuery) {
      filtered = filtered.filter(
        (tx) =>
          tx.policy_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.amount?.toString().includes(searchQuery) ||
          tx.momo_number?.includes(searchQuery) ||
          tx.claim_number?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter((tx) => {
        const normalizedType = tx.type?.toLowerCase().replace(" ", "_")
        return normalizedType === typeFilter
      })
    }

    if (directionFilter !== "all") {
      filtered = filtered.filter((tx) => getTransactionDirection(tx.type) === directionFilter)
    }

    if (dateFilter !== "all") {
      const now = new Date()
      const filterDate = new Date()

      switch (dateFilter) {
        case "today":
          filterDate.setHours(0, 0, 0, 0)
          filtered = filtered.filter((tx) => new Date(tx.timestamp) >= filterDate)
          break
        case "week":
          filterDate.setDate(now.getDate() - 7)
          filtered = filtered.filter((tx) => new Date(tx.timestamp) >= filterDate)
          break
        case "month":
          filterDate.setMonth(now.getMonth() - 1)
          filtered = filtered.filter((tx) => new Date(tx.timestamp) >= filterDate)
          break
        case "year":
          filterDate.setFullYear(now.getFullYear() - 1)
          filtered = filtered.filter((tx) => new Date(tx.timestamp) >= filterDate)
          break
      }
    }

    setFilteredTransactions(filtered)
    setCurrentPage(1)
  }, [transactionData, searchQuery, typeFilter, directionFilter, dateFilter])

  const totalPages = Math.ceil((filteredTransactions?.length || 0) / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTransactions = filteredTransactions?.slice(startIndex, startIndex + itemsPerPage) || []

  const policyPayments = (filteredTransactions || []).filter((tx) => tx.type === "Policy Payment").length

  const getTypeBadge = (type) => {
    switch (type) {
      case "Policy Payment":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400">
            <Shield className="w-3 h-3 mr-1" />
            Policy Payment
          </Badge>
        )
      case "Claim Payout":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400">
            <CreditCard className="w-3 h-3 mr-1" />
            Claim Payout
          </Badge>
        )
      case "Refund":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400">
            Refund
          </Badge>
        )
      default:
        return <Badge variant="outline">{type}</Badge>
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Wallet className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Transaction History</h1>
                <p className="text-muted-foreground">View all your payments and claim payouts</p>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <Alert className="mb-6 border-destructive/50 bg-destructive/10">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-destructive">{error}</AlertDescription>
          </Alert>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Amount Paid</p>
                  <p className="text-2xl font-bold text-grey-600">
                    GHS{" "}
                    {(filteredTransactions || [])
                      .filter((tx) => tx.type === "Policy Payment")
                      .reduce((sum, tx) => sum + Number.parseFloat(tx.amount || 0), 0)
                      .toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Premium payments</p>
                </div>
                <TrendingUp className="h-8 w-8 text-grey-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Amount Received</p>
                  <p className="text-2xl font-bold text-green-600">
                    GHS{" "}
                    {(
                      apiResponse?.total_received ||
                      (filteredTransactions || [])
                        .filter((tx) => tx.type === "Claim Payout")
                        .reduce((sum, tx) => sum + Number.parseFloat(tx.amount || 0), 0)
                    ).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Claim payouts</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Transactions</p>
                  <p className="text-2xl font-bold text-card-foreground">{filteredTransactions.length}</p>
                </div>
                <CreditCard className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Policy Payments</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {apiResponse?.policy_payment_count || policyPayments}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        
        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Transactions
              {(searchQuery || typeFilter !== "all" || directionFilter !== "all" || dateFilter !== "all") && (
                <Badge variant="secondary" className="ml-2">
                  {filteredTransactions.length} filtered
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {filteredTransactions.length === 0 && !loading
                ? "No transactions found matching your criteria"
                : `Showing ${startIndex + 1}-${Math.min(startIndex + itemsPerPage, filteredTransactions.length)} of ${filteredTransactions.length} transactions`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                    <div className="text-right space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-12">
                <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No transactions found</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  {searchQuery || typeFilter !== "all" || directionFilter !== "all" || dateFilter !== "all"
                    ? "Try adjusting your search criteria or filters."
                    : "You haven't made any transactions yet."}
                </p>
                {(searchQuery || typeFilter !== "all" || directionFilter !== "all" || dateFilter !== "all") && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("")
                      setTypeFilter("all")
                      setDirectionFilter("all")
                      setDateFilter("all")
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {paginatedTransactions.map((transaction, index) => {
                    const direction = getTransactionDirection(transaction.type)
                    const isIncoming = direction === "incoming"

                    return (
                      <div
                        key={transaction.id || index}
                        className="flex items-center space-x-4 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback
                            className={`${isIncoming ? "bg-green-100 text-green-700" : "bg-red-100 text-grey-700"}`}
                          >
                            {transaction.policy_name
                              ?.split(" ")
                              .map((word) => word[0])
                              .join("")
                              .toUpperCase() || (isIncoming ? "IN" : "OUT")}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-card-foreground">{transaction.policy_name}</p>
                            {getTypeBadge(transaction.type)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(transaction.timestamp)}
                            </span>
                            {transaction.momo_number && (
                              <span className="font-mono text-xs">MoMo: {transaction.momo_number}</span>
                            )}
                            {transaction.claim_number && (
                              <span className="text-xs">Claim: #{transaction.claim_number}</span>
                            )}
                          </div>
                          {transaction.claim_title && (
                            <p className="text-xs text-muted-foreground">{transaction.claim_title}</p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className={`font-bold text-lg ${isIncoming ? "text-green-600" : "text-grey-600"}`}>
                            {isIncoming ? "+" : ""}GHS {Number.parseFloat(transaction.amount).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">{isIncoming ? "Received" : "Paid"}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={filteredTransactions.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onItemsPerPageChange={setItemsPerPage}
                    showItemsPerPage={true}
                    itemsPerPageOptions={[10, 20, 50]}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

