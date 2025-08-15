"use client"

import { useState, useRef } from "react"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, DollarSign, Clock, CheckCircle, Calendar } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"
import { useUser } from "@/context/UserContext"

export default function JoinPolicyDialog({
  policyId,
  policyName,
  premiumPrice,
  regularPrice,
  premiumCoverage,
  regularCoverage,
  duration: policyDuration,
  onJoinSuccess,
}) {
  const [plan, setPlan] = useState("Regular")
  const [duration, setDuration] = useState("")
  const [momo, setMomo] = useState("")
  const [loading, setLoading] = useState(false)
  const { user } = useUser()
  const closeRef = useRef(null)

  const formatCurrency = (amount) => {
    return `GHS ${Number.parseFloat(amount || 0).toLocaleString()}`
  }

  const getSelectedPrice = () => {
    return plan === "Premium" ? premiumPrice : regularPrice
  }

  const getSelectedCoverage = () => {
    return plan === "Premium" ? premiumCoverage : regularCoverage
  }

  

  const getExpiryDate = () => {
    if (!duration) return null
    const today = new Date()
    const expiry = new Date(today)
    expiry.setMonth(expiry.getMonth() + Number.parseInt(duration))
    return expiry.toLocaleDateString()
  }

  const handleJoin = async () => {
    if (!duration || !momo) {
      toast.error("Please fill all fields")
      return
    }

    if (Number.parseInt(duration) < 1) {
      toast.error("Duration must be at least 1 month")
      return
    }

    setLoading(true)
    try {
      await api.post("join-policy/", {
        policy_id: policyId,
        plan_type: plan,
        duration: duration,
        momo_number: momo,
      })

      toast.success("Successfully joined policy!")
      onJoinSuccess?.()
      setTimeout(() => closeRef.current?.click(), 300)
    } catch (err) {
      console.error(err)
      const errorMessage = err.response?.data?.error || "Failed to join policy."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-fit cursor-pointer" size="lg">
          Join Policy
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Join {policyName}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* User Information */}
          {user && (
            <div className="grid gap-2">
              <Label>Joining as</Label>
              <Input
                value={user.name || `${user.first_name} ${user.last_name}` || user.username}
                disabled
                className="bg-muted"
              />
            </div>
          )}

          {/* Plan Selection */}
          <div className="grid gap-3">
            <Label htmlFor="plan">Select Plan Type</Label>
            <Select onValueChange={setPlan} defaultValue="Regular">
              <SelectTrigger id="plan">
                <SelectValue placeholder="Select a plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Regular">
                  <div className="flex items-center justify-between w-full">
                    <span>Regular Plan</span>
                    <span className="ml-4 font-semibold">{formatCurrency(regularPrice)}/month</span>
                  </div>
                </SelectItem>
                <SelectItem value="Premium">
                  <div className="flex items-center justify-between w-full">
                    <span>Premium Plan</span>
                    <span className="ml-4 font-semibold">{formatCurrency(premiumPrice)}/month</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

           
          </div>

          {/* Duration Input */}
          <div className="grid gap-2">
            <Label htmlFor="duration">Subscription Duration (in months)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              max="60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 6"
              required
            />
            {duration && (
              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  Policy will expire on: <span className="font-semibold">{getExpiryDate()}</span>
                </p>
                <p className="text-xs">
                  You'll be charged {formatCurrency(getSelectedPrice())} monthly for {duration} months
                </p>
              </div>
            )}
          </div>

          {/* MoMo Number */}
          <div className="grid gap-2">
            <Label htmlFor="momo">Mobile Money Number</Label>
            <Input
              id="momo"
              type="tel"
              value={momo}
              onChange={(e) => setMomo(e.target.value)}
              placeholder="e.g. 024XXXXXXX"
              required
            />
            <p className="text-xs text-muted-foreground">
              Your mobile money number will be used for monthly premium payments
            </p>
          </div>

          

          {/* Summary */}
          {duration && momo && (
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-2">Subscription Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-medium">{plan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly Premium:</span>
                    <span className="font-medium">{formatCurrency(getSelectedPrice())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Subscription Duration:</span>
                    <span className="font-medium">{duration} months</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Coverage Amount:</span>
                    <span className="font-medium">{formatCurrency(getSelectedCoverage())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Policy Expires:</span>
                    <span className="font-medium">{getExpiryDate()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1 mt-2">
                    <span className="font-semibold">First Payment:</span>
                    <span className="font-semibold text-primary">{formatCurrency(getSelectedPrice())}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          {/* Hidden close for programmatic use */}
          <DialogClose asChild>
            <button ref={closeRef} className="hidden" />
          </DialogClose>
          <Button onClick={handleJoin} disabled={loading || !duration || !momo}>
            {loading ? "Processing..." : `Join Policy - Pay ${formatCurrency(getSelectedPrice())}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
