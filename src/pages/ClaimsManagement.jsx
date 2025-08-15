"use client"

import { DialogFooter } from "@/components/ui/dialog"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Pagination } from "../components/ui/pagination"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Shield,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Filter,
  Search,
  FileText,
  User,
  Eye,
  BookOpenCheck,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import { useUser } from "@/context/UserContext"

export default function ClaimsManagement() {
  const [claims, setClaims] = useState([])
  const [filteredClaims, setFilteredClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedClaim, setSelectedClaim] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const navigate = useNavigate()
  const { user } = useUser()
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingClaim, setViewingClaim] = useState(null)

  // Check if user is an insurer
  const isInsurer = user?.role === "Insurer" || user?.groups?.includes("Insurer")

  useEffect(() => {
    if (!isInsurer) {
      navigate("/dashboard")
      return
    }

    async function fetchClaims() {
      try {
        setError(null)
        const res = await api.get("all-claims/")
        setClaims(res.data)
        setFilteredClaims(res.data)
      } catch (err) {
        console.error("Failed to fetch claims", err)
        if (err.response?.status === 403) {
          setError("You don't have permission to access this page.")
          navigate("/dashboard")
        } else {
          setError("Failed to load claims. Please try again.")
        }
      } finally {
        setLoading(false)
      }
    }
    fetchClaims()
  }, [isInsurer, navigate])

  // Filter claims based on search and status
  useEffect(() => {
    let filtered = claims

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (claim) =>
          claim.claim_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.claimant?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.policy_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((claim) => claim.status?.toLowerCase() === statusFilter)
    }

    setFilteredClaims(filtered)
    setCurrentPage(1)
  }, [claims, searchQuery, statusFilter])

  // Pagination
  const totalPages = Math.ceil(filteredClaims.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedClaims = filteredClaims.slice(startIndex, startIndex + itemsPerPage)

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        )
      case "denied":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Denied
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const handleProcessClaim = async (claimId, status, payoutAmount = null, adjustmentNote = "") => {
    setProcessing(true)
    try {
      const payload = {
        status,
        ...(status === "Approved" && { payout_amount: payoutAmount }),
        ...(adjustmentNote && { adjustment_note: adjustmentNote }),
      }

      await api.post(`process-claim/${claimId}/`, payload)

      toast.success(`Claim ${status.toLowerCase()} successfully!`)

      // Refresh claims list
      const res = await api.get("all-claims/")
      setClaims(res.data)
      setDialogOpen(false)
      setSelectedClaim(null)
    } catch (err) {
      console.error("Failed to process claim", err)
      toast.error(err.response?.data?.error || "Failed to process claim. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const ClaimProcessDialog = ({ claim, open, onOpenChange }) => {
    const [action, setAction] = useState("")
    const [payoutAmount, setPayoutAmount] = useState(claim?.claim_amount || "")
    const [adjustmentNote, setAdjustmentNote] = useState("")

    const handleSubmit = (e) => {
      e.preventDefault()
      if (action === "Approved" && (!payoutAmount || Number.parseFloat(payoutAmount) <= 0)) {
        toast.error("Please enter a valid payout amount")
        return
      }
      handleProcessClaim(claim?.id, action, payoutAmount, adjustmentNote)
    }

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Claim</DialogTitle>
            <DialogDescription>Review and process claim #{claim?.claim_number}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Action</Label>
              <Select value={action} onValueChange={setAction} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Approved">Approve Claim</SelectItem>
                  <SelectItem value="Denied">Deny Claim</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {action === "Approved" && (
              <div className="space-y-2">
                <Label htmlFor="payout">Payout Amount (GHS)</Label>
                <Input
                  id="payout"
                  type="number"
                  step="0.01"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  placeholder="Enter payout amount"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Requested: GHS {Number.parseFloat(claim?.claim_amount || 0).toLocaleString()}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="note">Adjustment Note (Optional)</Label>
              <Textarea
                id="note"
                value={adjustmentNote}
                onChange={(e) => setAdjustmentNote(e.target.value)}
                placeholder="Add any notes about this decision..."
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!action || processing}>
                {processing ? "Processing..." : `${action === "Approved" ? "Approve" : "Deny"} Claim`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  const ClaimViewDialog = ({ claim, open, onOpenChange }) => {
    if (!claim) return null

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Claim Details - #{claim.claim_number}
            </DialogTitle>
            <DialogDescription>Complete information for this insurance claim</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Status and Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                <div className="mt-1">{getStatusBadge(claim.status)}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Claim Number</Label>
                <p className="mt-1 font-mono text-sm">{claim.claim_number}</p>
              </div>
            </div>

            {/* Claimant and Policy Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Claimant</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {claim.claimant?.charAt(0).toUpperCase() || "C"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <span className="text-sm font-medium">{claim.claimant}</span>
                    {claim.claimant_email && <p className="text-xs text-muted-foreground">{claim.claimant_email}</p>}
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Policy</Label>
                <p className="mt-1 text-sm font-medium">{claim.policy_name}</p>
                {claim.policy_type && <p className="text-xs text-muted-foreground">{claim.policy_type} Plan</p>}
              </div>
            </div>

            {/* Financial Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Amount Requested</Label>
                <p className="mt-1 text-lg font-bold text-card-foreground">
                  GHS {Number.parseFloat(claim.claim_amount).toLocaleString()}
                </p>
              </div>
              {claim.payout_amount && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Payout Amount</Label>
                  <p className="mt-1 text-lg font-bold text-green-600">
                    GHS {Number.parseFloat(claim.payout_amount).toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Date Submitted</Label>
                <p className="mt-1 text-sm">
                  {claim.claim_date
                    ? new Date(claim.claim_date).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "N/A"}
                </p>
              </div>
              {claim.approval_date && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Date Processed</Label>
                  <p className="mt-1 text-sm">
                    {new Date(claim.approval_date).toLocaleDateString("en-GB", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Description */}
            {claim.description && (
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                <div className="mt-2 p-3 bg-muted/50 rounded-lg border">
                  <p className="text-sm whitespace-pre-line">{claim.description}</p>
                </div>
              </div>
            )}

            {/* Processing Notes */}
            {claim.adjustment_note && (
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Processing Notes</Label>
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-200">{claim.adjustment_note}</p>
                </div>
              </div>
            )}

            {/* Documents section */}
            {claim.documents && claim.documents.length > 0 && (
              <div>
                <Label className="text-sm font-medium text-muted-foreground mb-3 block">Supporting Documents</Label>
                <div className="bg-background p-3 rounded-lg border">
                  <div className="space-y-2">
                    {claim.documents.map((doc, index) => (
                      <div key={doc.id || index} className="flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <button
                          type="button"
                          className="text-primary hover:underline text-left"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            console.log("Opening document:", doc.file_url)
                            window.open(doc.file_url, "_blank", "noopener,noreferrer")
                          }}
                        >
                          {doc.filename || `Document ${index + 1}`}
                        </button>
                        <span className="text-xs text-muted-foreground">
                          (Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons for Pending Claims */}
            {claim.status === "Pending" && (
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={() => {
                    setViewDialogOpen(false)
                    setSelectedClaim(claim)
                    setDialogOpen(true)
                  }}
                  className="flex-1"
                >
                  Process Claim
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!isInsurer) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Claims Management</h1>
          </div>
          <p className="text-muted-foreground">Review and process insurance claims from policyholders</p>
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
                  <p className="text-sm font-medium text-muted-foreground">Total Claims</p>
                  <p className="text-2xl font-bold text-card-foreground">{filteredClaims.length}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {filteredClaims.filter((c) => c.status === "Pending").length}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {filteredClaims.filter((c) => c.status === "Approved").length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    GHS{" "}
                    {filteredClaims
                      .reduce(
                        (sum, claim) => sum + Number.parseFloat(claim.payout_amount || claim.claim_amount || 0),
                        0,
                      )
                      .toLocaleString()}
                  </p>
                </div>
                <Wallet className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters Section */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search claims by number, claimant, or policy..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="denied">Denied</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Claims Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Claims List
              {(searchQuery || statusFilter !== "all") && (
                <Badge variant="secondary" className="ml-2">
                  {filteredClaims.length} filtered
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {filteredClaims.length === 0 && !loading
                ? "No claims found matching your criteria"
                : `Showing ${startIndex + 1}-${Math.min(startIndex + itemsPerPage, filteredClaims.length)} of ${filteredClaims.length} claims`}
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
            ) : filteredClaims.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No claims found</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  {searchQuery || statusFilter !== "all"
                    ? "Try adjusting your search criteria or filters."
                    : "No claims have been submitted yet."}
                </p>
                {(searchQuery || statusFilter !== "all") && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("")
                      setStatusFilter("all")
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {paginatedClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex items-center space-x-4 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {claim.claimant?.charAt(0).toUpperCase() || "C"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-card-foreground">#{claim.claim_number}</p>
                          {getStatusBadge(claim.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {claim.claimant}
                          </span>
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            {claim.policy_name}
                          </span>
                          {claim.policy_type && <span className="text-xs">({claim.policy_type} Plan)</span>}
                        </div>
                        {claim.title && <p className="text-xs text-muted-foreground line-clamp-1">{claim.title}</p>}
                      </div>

                      <div className="text-right space-y-1">
                        <p className="font-bold text-lg text-card-foreground">
                          GHS {Number.parseFloat(claim.payout_amount || claim.claim_amount).toLocaleString()}
                        </p>
                        {claim.payout_amount && claim.payout_amount !== claim.claim_amount && (
                          <p className="text-xs text-muted-foreground line-through">
                            Originally: GHS {Number.parseFloat(claim.claim_amount).toLocaleString()}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(claim.claim_date).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2">
                          {claim.status === "Pending" && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedClaim(claim)
                                setDialogOpen(true)
                              }}
                              className="flex items-center gap-1"
                            >
                              <BookOpenCheck className="h-3 w-3" />
                              Process
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex items-center gap-1 bg-transparent"
                            onClick={() => {
                              setViewingClaim(claim)
                              setViewDialogOpen(true)
                            }}
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={filteredClaims.length}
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

        {/* Process Claim Dialog */}
        <ClaimProcessDialog claim={selectedClaim} open={dialogOpen} onOpenChange={setDialogOpen} />

        {/* Claim View Dialog */}
        <ClaimViewDialog claim={viewingClaim} open={viewDialogOpen} onOpenChange={setViewDialogOpen} />
      </div>
    </div>
  )
}
