import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import {
  AlertCircle,
  CalendarIcon,
  CheckCircle,
  Clock,
  FileText,
  Info,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react"
import { TimePicker } from "@/components/ui/time-picker"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function Claims() {
  const [policies, setPolicies] = useState([])
  const [claims, setClaims] = useState([])
  const [loadingClaims, setLoadingClaims] = useState(true)
  const [loadingPolicies, setLoadingPolicies] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [expandedClaims, setExpandedClaims] = useState(new Set())
  const [form, setForm] = useState({
    policy_id: "",
    title: "",
    claim_amount: "",
    date_of_occurrence: "",
    time_of_occurrence: "",
    location: "",
    incident_type: "",
  })
  const [selectedFiles, setSelectedFiles] = useState([])
  const [selectedPolicy, setSelectedPolicy] = useState(null)

  useEffect(() => {
    async function loadInitialData() {
      try {
        setError(null)
        const [policiesRes, claimsRes] = await Promise.all([api.get("my-policies/"), api.get("claims/")])
        setPolicies(policiesRes.data)
        setClaims(claimsRes.data)
      } catch (err) {
        console.error("Failed to fetch data", err)
        setError("Failed to load data. Please try again.")
      } finally {
        setLoadingPolicies(false)
        setLoadingClaims(false)
      }
    }
    loadInitialData()
  }, [])

  // Get selected policy details for validation
  const getSelectedPolicyDetails = () => {
    if (!form.policy_id) return null
    return policies.find((p) => String(p.policy_id) === String(form.policy_id))
  }

  // Validate claim amount against coverage
  const validateClaimAmount = (amount) => {
    const policy = getSelectedPolicyDetails()
    if (!policy || !amount) return { isValid: true, message: "" }

    const claimAmount = Number.parseFloat(amount)
    const coverageAmount = Number.parseFloat(policy.coverage_amount)

    if (claimAmount > coverageAmount) {
      return {
        isValid: false,
        message: `Claim amount cannot exceed your ${policy.plan} plan coverage of GHS ${coverageAmount.toLocaleString()}`,
      }
    }

    return { isValid: true, message: "" }
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // Validate claim amount
    const validation = validateClaimAmount(form.claim_amount)
    if (!validation.isValid) {
      toast.error(validation.message)
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()

      // Add form fields
      Object.keys(form).forEach((key) => {
        formData.append(key, form[key])
      })

      // Add files
      selectedFiles.forEach((file) => {
        formData.append("documents", file)
      })

      await api.post("submit-claim/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      toast.success("Claim submitted successfully!")
      setForm({
        policy_id: "",
        title: "",
        claim_amount: "",
        date_of_occurrence: "",
        time_of_occurrence: "",
        location: "",
        incident_type: "",
      })
      setSelectedFiles([])
      setSelectedPolicy(null)

      const refreshed = await api.get("claims/")
      setClaims(refreshed.data)
    } catch (err) {
      console.error("Submission failed", err)
      toast.error(err.response?.data?.error || "Submission failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // Handle file change
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf", "image/webp"]

    const validFiles = files.filter((file) => {
      if (file.size > maxSize) {
        toast.error(`${file.name} is too large. Maximum size is 5MB.`)
        return false
      }
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name} is not a supported file type.`)
        return false
      }
      return true
    })

    setSelectedFiles((prev) => [...prev, ...validFiles])
  }

  // Remove file
  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  // Toggle claim expansion
  const toggleClaimExpansion = (claimId) => {
    const newExpanded = new Set(expandedClaims)
    if (newExpanded.has(claimId)) {
      newExpanded.delete(claimId)
    } else {
      newExpanded.add(claimId)
    }
    setExpandedClaims(newExpanded)
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Insurance Claims</h1>
          <p className="text-muted-foreground">Submit and manage your insurance claims</p>
        </header>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="submit" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="submit">Submit Claim</TabsTrigger>
            <TabsTrigger value="my-claims">My Claims</TabsTrigger>
          </TabsList>

          {/* Submit Claim Tab */}
          <TabsContent value="submit">
            <Card>
              <CardHeader>
                <CardTitle>Submit a New Claim</CardTitle>
                <CardDescription>Fill out the form below to submit a new insurance claim</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingPolicies ? (
                  <div className="space-y-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : policies.length === 0 ? (
                  <Alert className="bg-blue-50 border-blue-200">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-blue-800">
                      You don't have any active policies. Please purchase a policy before submitting a claim.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Policy & Title */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="policy">Policy</Label>
                        <Select
                          value={form.policy_id}
                          onValueChange={(val) => {
                            const policy = policies.find((p) => String(p.policy_id) === String(val))
                            setSelectedPolicy(policy)
                            setForm((f) => ({ ...f, policy_id: val }))
                          }}
                          required
                        >
                          <SelectTrigger id="policy" className="h-10">
                            <SelectValue placeholder="Select a policy" />
                          </SelectTrigger>
                          <SelectContent>
                            {policies.map((p) => (
                              <SelectItem key={p.policy_id} value={String(p.policy_id)}>
                                {p.policy} ({p.plan})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={form.title}
                          onChange={(e) => setForm({ ...form, title: e.target.value })}
                          placeholder="e.g., Car accident on highway"
                          className="h-10"
                          required
                        />
                      </div>
                    </div>

                    {/* Date & Time */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="date">Date of Occurrence</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              id="date"
                              variant="outline"
                              className="w-full justify-start text-left font-normal h-10 bg-transparent"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {form.date_of_occurrence ? (
                                new Date(form.date_of_occurrence).toLocaleDateString()
                              ) : (
                                <span className="text-muted-foreground">Select a date</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={form.date_of_occurrence ? new Date(form.date_of_occurrence) : undefined}
                              onSelect={(d) =>
                                d &&
                                setForm((prev) => ({
                                  ...prev,
                                  date_of_occurrence: d.toISOString().split("T")[0],
                                }))
                              }
                              disabled={(date) => date > new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="time">Time of Occurrence</Label>
                        <TimePicker
                          id="time"
                          value={form.time_of_occurrence}
                          onChange={(time) => setForm((prev) => ({ ...prev, time_of_occurrence: time }))}
                          placeholder="Select time"
                        />
                      </div>
                    </div>

                    {/* Location & Incident Type */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={form.location}
                          onChange={(e) => setForm({ ...form, location: e.target.value })}
                          placeholder="e.g., Accra, Ghana"
                          className="h-10"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="incident_type">Incident Type</Label>
                        <Input
                          id="incident_type"
                          value={form.incident_type}
                          onChange={(e) => setForm({ ...form, incident_type: e.target.value })}
                          placeholder="e.g., Theft, Fire, Flood"
                          className="h-10"
                          required
                        />
                      </div>
                    </div>

                    {/* Claim Amount with validation */}
                    <div className="space-y-2">
                      <Label htmlFor="claim_amount">Claim Amount (GHS)</Label>
                      <Input
                        id="claim_amount"
                        type="number"
                        value={form.claim_amount}
                        onChange={(e) => setForm({ ...form, claim_amount: e.target.value })}
                        placeholder="e.g., 1200"
                        className="h-10"
                        required
                      />

                      {/* Coverage info and validation */}
                      {selectedPolicy && (
                        <div className="text-sm space-y-1">
                          <p className="text-muted-foreground">
                            Your {selectedPolicy.plan} plan coverage:
                            <span className="font-semibold text-primary ml-1">
                              GHS {Number.parseFloat(selectedPolicy.coverage_amount).toLocaleString()}
                            </span>
                          </p>
                          {form.claim_amount && (
                            <div>
                              {validateClaimAmount(form.claim_amount).isValid ? (
                                <p className="text-green-600 text-xs flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3" />
                                  Claim amount is within coverage limit
                                </p>
                              ) : (
                                <p className="text-red-600 text-xs flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  {validateClaimAmount(form.claim_amount).message}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Document Upload */}
                    <div className="space-y-2">
                      <Label htmlFor="documents">Supporting Documents</Label>
                      <div className="space-y-3">
                        <Input
                          id="documents"
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.pdf,.webp"
                          onChange={handleFileChange}
                          className="h-10"
                        />
                        <p className="text-xs text-muted-foreground">
                          Upload supporting documents (images, PDFs). Max 5MB per file.
                        </p>

                        {/* Selected Files Display */}
                        {selectedFiles.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Selected Files:</p>
                            <div className="space-y-2">
                              {selectedFiles.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    <span className="text-sm">{file.name}</span>
                                    <span className="text-xs text-muted-foreground">
                                      ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                    </span>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeFile(index)}
                                    className="h-6 w-6 p-0"
                                  >
                                    ×
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-11"
                      disabled={submitting || !form.policy_id || !validateClaimAmount(form.claim_amount).isValid}
                    >
                      {submitting ? "Submitting..." : "Submit Claim"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Claims Tab */}
          <TabsContent value="my-claims">
            <Card>
              <CardHeader>
                <CardTitle>My Claims</CardTitle>
                <CardDescription>View and track the status of your submitted claims</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingClaims ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <Skeleton className="h-5 w-1/3" />
                            <Skeleton className="h-6 w-20" />
                          </div>
                          <div className="flex items-center justify-between">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-4 w-1/4" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : claims.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground">No claims yet</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      You haven't submitted any claims yet. Use the "Submit Claim" tab to file a new claim.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {claims.map((claim) => {
                      const isExpanded = expandedClaims.has(claim.id)
                      return (
                        <Card key={claim.id} className="transition-all duration-200 hover:shadow-md">
                          <CardContent className="p-4">
                            {/* Collapsed View - Always Visible */}
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex-1">
                                <h3 className="font-medium text-lg">{claim.title}</h3>
                                <p className="text-sm text-muted-foreground">#{claim.claim_number}</p>
                              </div>
                              {getStatusBadge(claim.status)}
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-6 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Requested Amount: </span>
                                  <span className="font-medium">
                                    GHS {Number.parseFloat(claim.claim_amount).toLocaleString()}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Date: </span>
                                  <span className="font-medium">{new Date(claim.claim_date).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleClaimExpansion(claim.id)}
                                className="flex items-center space-x-1 text-muted-foreground hover:text-foreground"
                              >
                                <span className="text-xs">{isExpanded ? "Less" : "More"}</span>
                                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </Button>
                            </div>

                            {/* Expanded View - Conditionally Visible */}
                            {isExpanded && (
                              <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3 text-sm">
                                  <div>
                                    <p className="text-muted-foreground">Status</p>
                                    <p className="font-medium">{claim.status}</p>
                                  </div>
                                  {claim.approval_date && (
                                    <div>
                                      <p className="text-muted-foreground">
                                        {claim.status === "Approved" ? "Approval Date" : "Decision Date"}
                                      </p>
                                      <p className="font-medium">
                                        {new Date(claim.approval_date).toLocaleDateString()}
                                      </p>
                                    </div>
                                  )}
                                  {claim.payout_amount && (
                                    <div>
                                      <p className="text-muted-foreground">Payout Amount</p>
                                      <p className="font-medium text-green-600">
                                        GHS {Number.parseFloat(claim.payout_amount).toLocaleString()}
                                      </p>
                                    </div>
                                  )}
                                </div>

                                {claim.description && (
                                  <div className="bg-background p-3 rounded-lg">
                                    <p className="text-muted-foreground text-xs mb-1">Description</p>
                                    <div className="text-sm whitespace-pre-line">{claim.description}</div>
                                  </div>
                                )}

                                {/* Adjustment Note - Show for Approved/Denied claims */}
                                {(claim.status === "Approved" || claim.status === "Denied") &&
                                  claim.adjustment_note && (
                                    <div className="p-3 bg-muted/50 rounded-lg border-l-4 border-l-primary">
                                      <div className="flex items-center gap-2 mb-2">
                                        <MessageSquare className="h-4 w-4 text-primary" />
                                        <p className="text-sm font-medium text-primary">
                                          {claim.status === "Approved" ? "Approval Notes" : "Denial Reason"}
                                        </p>
                                      </div>
                                      <div className="text-sm text-muted-foreground whitespace-pre-line">
                                        {claim.adjustment_note}
                                      </div>
                                    </div>
                                  )}

                                {/* Documents section in expanded view */}
                                {claim.documents && claim.documents.length > 0 && (
                                  <div className="bg-background p-3 rounded-lg">
                                    <p className="text-muted-foreground text-xs mb-2">Supporting Documents</p>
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
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// Helper function to get status badge
const getStatusBadge = (status) => {
  switch (status?.toLowerCase()) {
    case "approved":
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Approved
        </Badge>
      )
    case "pending":
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
          <Clock className="w-3 h-3 mr-1" />
          Pending
        </Badge>
      )
    case "denied":
      return (
        <Badge variant="destructive">
          <AlertCircle className="w-3 h-3 mr-1" />
          Denied
        </Badge>
      )
    case "rejected":
      return (
        <Badge variant="destructive">
          <AlertCircle className="w-3 h-3 mr-1" />
          Rejected
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}
