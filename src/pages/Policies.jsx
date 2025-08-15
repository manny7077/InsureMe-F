"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Pagination } from "@/components/ui/pagination"
import { Building2, Shield, AlertCircle, ArrowRight, Filter, Star, Phone } from "lucide-react"

export default function Policies() {
  const [policies, setPolicies] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelected] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(9)

  useEffect(() => {
    async function fetchData() {
      try {
        setError(null)
        const [polRes, catRes] = await Promise.all([api.get("policies/"), api.get("categories/")])
        setPolicies(polRes.data)
        setCategories(Array.isArray(catRes.data.categories) ? catRes.data.categories : [])
      } catch (err) {
        console.error("Failed to fetch policies", err)
        setError("Failed to load policies. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const filtered =
    selectedCategory && selectedCategory !== "all" ? policies.filter((p) => p.category === selectedCategory) : policies

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPolicies = filtered.slice(startIndex, startIndex + itemsPerPage)

  // Reset to page 1 when filter or items per page changes
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategory, itemsPerPage])

  const formatCurrency = (amount) => {
    return `GHS ${Number.parseFloat(amount || 0).toLocaleString()}`
  }

  const calculateSavings = (regularPrice, premiumPrice) => {
    const savings = Number.parseFloat(regularPrice) - Number.parseFloat(premiumPrice)
    return savings > 0 ? savings : 0
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Available Policies</h1>
              <p className="text-muted-foreground">Browse and compare insurance policies from different providers</p>
            </div>
            <Button
              onClick={() => navigate("/dashboard/my-policies")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Shield className="h-4 w-4" />
              View My Policies
            </Button>
          </div>
        </header>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Filter Section */}
        <div className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select onValueChange={setSelected} value={selectedCategory}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.name} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCategory && selectedCategory !== "all" && (
                <Badge variant="secondary" className="ml-2">
                  {filtered.length} {filtered.length === 1 ? "policy" : "policies"} found
                </Badge>
              )}
            </div>
          </CardContent>
        </div>

        {/* Policies Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <Skeleton className="h-6 w-full mb-3" />
                  <Skeleton className="h-8 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">
              {selectedCategory && selectedCategory !== "all" ? "No policies found" : "No policies available"}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {selectedCategory && selectedCategory !== "all"
                ? `No policies match the "${selectedCategory}" category. Try selecting a different category.`
                : "There are no insurance policies available at the moment."}
            </p>
            {selectedCategory && selectedCategory !== "all" && (
              <Button variant="outline" size="sm" onClick={() => setSelected("")} className="mt-3">
                Clear filter
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              {paginatedPolicies.map((policy) => (
                <Card key={policy.id} className="transition-all duration-200 hover:shadow-lg group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1">{policy.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mb-2">
                          <Building2 className="h-3 w-3" />
                          {policy.company?.name || policy.company}
                        </CardDescription>
                        {/* Company Rating and Contact */}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          
                          {policy.company?.contact && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              <span>{policy.company.contact}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {policy.category && (
                        <Badge variant="outline" className="text-xs">
                          {policy.category}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{policy.description}</p>

                    {/* Coverage & Pricing Section */}
                    <div className="space-y-3 mb-4">
                      {/* Coverage Amounts */}
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <h4 className="text-sm font-medium mb-2">Coverage Amounts</h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Premium Plan</p>
                            <p className="font-semibold text-green-600">
                              {formatCurrency(policy.premium_coverage_amount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Regular Plan</p>
                            <p className="font-semibold text-blue-600">
                              {formatCurrency(policy.regular_coverage_amount)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Monthly Pricing */}
                      <div className="bg-background p-3 rounded-lg border">
                        <h4 className="text-sm font-medium mb-2">Monthly Pricing</h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Premium Plan</p>
                            <p className="font-semibold text-lg">{formatCurrency(policy.premium_price)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Regular Plan</p>
                            <p className="font-semibold text-lg">{formatCurrency(policy.regular_price)}</p>
                          </div>
                        </div>

                        {/* Savings Badge */}
                        {calculateSavings(policy.regular_price, policy.premium_price) > 0 && (
                          <div className="mt-2 pt-2 border-t border-border">
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-200 text-xs">
                              Premium saves{" "}
                              {formatCurrency(calculateSavings(policy.regular_price, policy.premium_price))}
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Value Proposition
                      <div className="text-xs text-muted-foreground bg-blue-50 p-2 rounded">
                        <div className="flex justify-between">
                          <span>Premium: Higher coverage, lower cost</span>
                          <span className="font-medium">
                            {policy.premium_coverage_amount && policy.regular_coverage_amount
                              ? `${Math.round(
                                  (policy.premium_coverage_amount / policy.regular_coverage_amount) * 100,
                                )}% more coverage`
                              : ""}
                          </span>
                        </div>
                      </div> */}
                    </div>

                    <Button
                      variant="outline"
                      className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors bg-transparent cursor-pointer"
                      onClick={() => navigate(`/dashboard/policies/${policy.id}`)}
                    >
                      View Details & Subscribe
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filtered.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
                showItemsPerPage={true}
                itemsPerPageOptions={[6, 9, 12]}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
