"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Pagination } from "@/components/ui/pagination"
import { ArrowLeft, Shield, Calendar, Clock, AlertCircle, CheckCircle } from "lucide-react"

export default function MyPolicies() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchMyPolicies() {
      try {
        setError(null)
        const res = await api.get("my-policies/")
        setData(res.data)
      } catch (err) {
        console.error("Failed to fetch my policies", err)
        setError("Failed to load your policies. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchMyPolicies()
  }, [])

  // Pagination logic
  const totalPages = Math.ceil(data.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage)

  // Reset to page 1 when items per page changes
  useEffect(() => {
    setCurrentPage(1)
  }, [itemsPerPage])

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        )
      case "expired":
        return (
          <Badge variant="destructive">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">My Policies</h1>
          </div>
          <p className="text-muted-foreground">Manage and view all your active insurance policies</p>
        </header>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : data.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No policies found</h3>
            <p className="text-sm text-gray-500 mb-6">You haven't joined any insurance policies yet.</p>
            <Button onClick={() => navigate("/dashboard/policies")} className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Browse Available Policies
            </Button>
          </div>
        ) : (
          <>
            {/* Policies Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 mb-8">
              {paginatedData.map((policy, index) => (
                <Card key={index} className="transition-all duration-200 hover:shadow-lg">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1">{policy.policy}</CardTitle>
                        <CardDescription className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            Plan: <strong>{policy.plan}</strong>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {policy.duration} months
                          </span>
                        </CardDescription>
                      </div>
                      {getStatusBadge(policy.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <p className="text-muted-foreground mb-1">Joined on</p>
                        <p className="font-medium flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(policy.joined_on)}
                        </p>
                      </div>
                   
                    </div>

                    {/* Additional policy details if available */}
                    {(policy.premium_amount || policy.coverage_amount) && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {policy.premium_amount && (
                            <div>
                              <p className="text-muted-foreground">Premium</p>
                              <p className="font-semibold">
                                GHS {Number.parseFloat(policy.premium_amount).toLocaleString()}
                              </p>
                            </div>
                          )}
                          {policy.coverage_amount && (
                            <div>
                              <p className="text-muted-foreground">Coverage</p>
                              <p className="font-semibold">
                                GHS {Number.parseFloat(policy.coverage_amount).toLocaleString()}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={data.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              showItemsPerPage={data.length > 6}
              itemsPerPageOptions={[5, 10, 15]}
            />
          </>
        )}
      </div>
    </div>
  )
}
