import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Building2, Shield, Star, Phone, CheckCircle, AlertCircle, Clock, DollarSign } from "lucide-react"
import JoinPolicyDialog from "@/components/JoinPolicyDialog"

export default function PolicyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [policy, setPolicy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [joined, setJoined] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchPolicyData() {
      try {
        setError(null)
        const [policyRes, myPoliciesRes] = await Promise.all([api.get(`policies/${id}/`), api.get("my-policies/")])

        setPolicy(policyRes.data)

        // Check if current policy ID exists in user's joined policies
        const joinedIds = myPoliciesRes.data.map((sub) => sub.policy_id)
        setJoined(joinedIds.includes(Number(id)))
      } catch (err) {
        console.error("Failed to fetch policy or subscriptions:", err)
        setError("Failed to load policy details. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchPolicyData()
  }, [id])

  const formatCurrency = (amount) => {
    return `GHS ${Number.parseFloat(amount || 0).toLocaleString()}`
  }

  const calculateSavings = () => {
    if (!policy) return 0
    return Number.parseFloat(policy.regular_price) - Number.parseFloat(policy.premium_price)
  }

  const calculateCoverageIncrease = () => {
    if (!policy) return 0
    const increase =
      ((policy.premium_coverage_amount - policy.regular_coverage_amount) / policy.regular_coverage_amount) * 100
    return Math.round(increase)
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-6 w-1/3 mb-4" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
            <Skeleton className="h-10 w-32" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-sm mb-4" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back to Policies
        </Button>
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!policy) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-sm mb-4" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back to Policies
        </Button>
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-800">Policy not found.</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-sm" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        Back to Policies
      </Button>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-3xl font-bold mb-2">{policy.name}</CardTitle>
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  <span className="font-medium">{policy.company?.name || policy.company}</span>
                </div>
                
                {policy.company?.contact && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    <span>{policy.company.contact}</span>
                  </div>
                )}
              </div>
            </div>
            {policy.category && (
              <Badge variant="outline" className="text-sm">
                {policy.category}
              </Badge>
            )}
          </div>
          {policy.is_active === false && (
            <Alert className="mt-4 border-yellow-200 bg-yellow-50">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-yellow-800">
                This policy is currently inactive and not available for new subscriptions.
              </AlertDescription>
            </Alert>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Policy Description</h3>
            <p className="text-base leading-relaxed text-muted-foreground">{policy.description}</p>
          </div>

          {/* Company Information */}
          {policy.company?.description && (
            <div>
              <h3 className="text-lg font-semibold mb-2">About the Provider</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{policy.company.description}</p>
            </div>
          )}

          <Separator />

          {/* Plan Comparison */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Available Plans</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Premium Plan */}
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-primary">Premium Plan</CardTitle>
                    <Badge className="bg-primary text-primary-foreground">Recommended</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{formatCurrency(policy.premium_price)}</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="text-sm">
                        <strong>Coverage:</strong> {formatCurrency(policy.premium_coverage_amount)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <span className="text-sm">
                        <strong>Monthly Cost:</strong> {formatCurrency(policy.premium_price)}
                      </span>
                    </div>
                   
                  </div>

                  {calculateCoverageIncrease() > 0 && (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                      <div className="text-sm text-green-800">
                        <strong>{calculateCoverageIncrease()}% more coverage</strong> than Regular plan
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Regular Plan */}
              <Card className="border-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl">Regular Plan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">{formatCurrency(policy.regular_price)}</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">
                        <strong>Coverage:</strong> {formatCurrency(policy.regular_coverage_amount)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">
                        <strong>Monthly Cost:</strong> {formatCurrency(policy.regular_price)}
                      </span>
                    </div>
                   
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <div className="text-sm text-blue-800">
                      <strong>Budget-friendly option</strong> with essential coverage
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Savings Highlight */}
            {calculateSavings() > 0 && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">
                    Choose Premium and save {formatCurrency(calculateSavings())} per month compared to Regular!
                  </span>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Action Button */}
          <div className="flex justify-center">
            {!joined ? (
              policy.is_active !== false ? (
                <JoinPolicyDialog
                  policyId={policy.id}
                  policyName={policy.name}
                  premiumPrice={policy.premium_price}
                  regularPrice={policy.regular_price}
                  premiumCoverage={policy.premium_coverage_amount}
                  regularCoverage={policy.regular_coverage_amount}
                  duration={policy.duration}
                  onJoinSuccess={() => setJoined(true)}
                />
              ) : (
                <Button variant="outline" disabled>
                  Policy Not Available
                </Button>
              )
            ) : (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">You have already joined this policy</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
