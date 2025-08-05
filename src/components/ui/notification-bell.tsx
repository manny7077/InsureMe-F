import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell, CheckCircle, Clock, AlertCircle, Shield, Check } from "lucide-react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/api"
import { useUser } from "@/context/UserContext"
import { toast } from "sonner"

export function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [readNotifications, setReadNotifications] = useState(new Set())
  const navigate = useNavigate()
  const { user } = useUser()

  const isInsurer = user?.role === "Insurer" || user?.groups?.includes("Insurer")

  // Function to calculate unread count based on current notifications and read set
  const calculateUnreadCount = useCallback((notificationsList, readSet) => {
    return notificationsList.filter((n) => !readSet.has(n.id)).length
  }, [])

  // Update unread count whenever notifications or readNotifications change
  useEffect(() => {
    const newUnreadCount = calculateUnreadCount(notifications, readNotifications)
    setUnreadCount(newUnreadCount)
  }, [notifications, readNotifications, calculateUnreadCount])

  useEffect(() => {
    if (user) {
      // Load read notifications from localStorage
      const stored = localStorage.getItem(`read_notifications_${user.id}`)
      if (stored) {
        setReadNotifications(new Set(JSON.parse(stored)))
      }
      fetchNotifications()
      // Set up polling for real-time updates
      const interval = setInterval(fetchNotifications, 30000) // Poll every 30 seconds
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchNotifications = async () => {
    if (!user) return

    try {
      setLoading(true)
      const generatedNotifications = await generateNotificationsFromData()
      setNotifications(generatedNotifications)
      // Note: unread count will be calculated by the useEffect above
    } catch (error) {
      console.error("Failed to fetch notification data:", error)
      setNotifications([])
      // unread count will be set to 0 by the useEffect above
    } finally {
      setLoading(false)
    }
  }

  const generateNotificationsFromData = async () => {
    const notifications = []

    try {
      if (isInsurer) {
        // For insurers: Get pending claims
        const claimsRes = await api.get("all-claims/")
        const pendingClaims = claimsRes.data.filter((claim) => claim.status === "Pending")

        pendingClaims.forEach((claim) => {
          notifications.push({
            id: `claim-pending-${claim.id}`,
            type: "claim_pending",
            title: "New Claim Pending",
            message: `Claim #${claim.claim_number} from ${claim.claimant} requires review`,
            timestamp: claim.claim_date || new Date().toISOString(),
            data: { claimId: claim.id, claimNumber: claim.claim_number },
            priority: 1, // Higher priority for pending claims
          })
        })
      } else {
        // For regular users: Get their claims and check for status changes
        const claimsRes = await api.get("claims/")
        const userClaims = claimsRes.data

        userClaims.forEach((claim) => {
          // Check if claim was recently approved (within last 7 days)
          if (claim.status === "Approved" && claim.approval_date) {
            const approvalDate = new Date(claim.approval_date)
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            if (approvalDate > weekAgo) {
              notifications.push({
                id: `claim-approved-${claim.id}`,
                type: "claim_approved",
                title: "Claim Approved",
                message: `Your claim #${claim.claim_number} has been approved for GHS ${Number.parseFloat(claim.payout_amount || claim.claim_amount).toLocaleString()}`,
                timestamp: claim.approval_date,
                data: { claimId: claim.id, claimNumber: claim.claim_number },
                priority: 2,
              })
            }
          }

          // Check if claim was recently denied
          if (claim.status === "Denied" && claim.approval_date) {
            const denialDate = new Date(claim.approval_date)
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            if (denialDate > weekAgo) {
              notifications.push({
                id: `claim-denied-${claim.id}`,
                type: "claim_denied",
                title: "Claim Denied",
                message: `Your claim #${claim.claim_number} has been denied. Please contact support for more information.`,
                timestamp: claim.approval_date,
                data: { claimId: claim.id, claimNumber: claim.claim_number },
                priority: 2,
              })
            }
          }
        })

        // Check for policies expiring soon
        try {
          const policiesRes = await api.get("my-policies/")
          const policies = policiesRes.data

          policies.forEach((policy) => {
            if (policy.joined_on) {
              const joinedDate = new Date(policy.joined_on)
              const expiryDate = new Date(joinedDate)
              expiryDate.setMonth(expiryDate.getMonth() + (policy.duration || 12))

              const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

              if (expiryDate <= thirtyDaysFromNow && expiryDate > new Date()) {
                const daysUntilExpiry = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24))
                notifications.push({
                  id: `policy-expiry-${policy.policy_id}`,
                  type: "policy_renewal",
                  title: "Policy Renewal Due",
                  message: `Your ${policy.policy} policy expires in ${daysUntilExpiry} days`,
                  timestamp: new Date().toISOString(),
                  data: { policyId: policy.policy_id },
                  priority: 3,
                })
              }
            }
          })
        } catch (error) {
          console.log("Could not fetch policies for renewal notifications")
        }

        // Check for recent transactions (payments)
        try {
          const txRes = await api.get("recent-transactions/")
          const transactions = Array.isArray(txRes.data) ? txRes.data : txRes.data.transactions || []

          // Show notifications for transactions in the last 24 hours
          const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
          transactions.forEach((tx) => {
            const txDate = new Date(tx.timestamp)
            if (txDate > dayAgo && tx.type === "Policy Payment") {
              notifications.push({
                id: `payment-${tx.timestamp}-${tx.amount}`,
                type: "payment_received",
                title: "Payment Processed",
                message: `Your payment of GHS ${tx.amount} for ${tx.policy_name} has been processed`,
                timestamp: tx.timestamp,
                data: { amount: tx.amount, policyName: tx.policy_name },
                priority: 4,
              })
            }
          })
        } catch (error) {
          console.log("Could not fetch transactions for payment notifications")
        }
      }

      // Sort by priority and timestamp (newest first)
      return notifications.sort((a, b) => {
        if (a.priority !== b.priority) {
          return a.priority - b.priority // Lower priority number = higher priority
        }
        return new Date(b.timestamp) - new Date(a.timestamp)
      })
    } catch (error) {
      console.error("Error generating notifications:", error)
      return []
    }
  }

  const markAsRead = (notificationId) => {
    const newReadSet = new Set([...readNotifications, notificationId])
    setReadNotifications(newReadSet)
    // Save to localStorage
    localStorage.setItem(`read_notifications_${user.id}`, JSON.stringify([...newReadSet]))
  }

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id)
    const newReadSet = new Set([...readNotifications, ...allIds])
    setReadNotifications(newReadSet)
    // Save to localStorage
    localStorage.setItem(`read_notifications_${user.id}`, JSON.stringify([...newReadSet]))
    toast.success("All notifications marked as read")
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case "claim_pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "claim_approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "claim_denied":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "policy_renewal":
        return <Shield className="h-4 w-4 text-blue-500" />
      case "payment_received":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />
    }
  }

  const handleNotificationClick = (notification) => {
    // Mark as read
    if (!readNotifications.has(notification.id)) {
      markAsRead(notification.id)
    }

    // Navigate based on notification type
    switch (notification.type) {
      case "claim_pending":
        navigate("/dashboard/claims-management")
        break
      case "claim_approved":
      case "claim_denied":
        navigate("/dashboard/claims")
        break
      case "policy_renewal":
        navigate("/dashboard/my-policies")
        break
      case "payment_received":
        navigate("/dashboard/transactions")
        break
      default:
        break
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now - time) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative h-9 w-9 p-0 hover:bg-muted/80 transition-colors">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs font-bold"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {unreadCount} new
              </Badge>
            )}
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-6 px-2 text-xs">
                <Check className="h-3 w-3 mr-1" />
                Mark all read
              </Button>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {loading ? (
          <div className="p-4 text-center text-sm text-muted-foreground">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No notifications
          </div>
        ) : (
          notifications.map((notification) => {
            const isRead = readNotifications.has(notification.id)
            return (
              <DropdownMenuItem
                key={notification.id}
                className="flex items-start gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex-shrink-0 mt-0.5">{getNotificationIcon(notification.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        !isRead ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {notification.title}
                    </p>
                    {!isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 ml-2" />}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-1">{notification.message}</p>
                  <p className="text-xs text-muted-foreground">{formatTimeAgo(notification.timestamp)}</p>
                </div>
              </DropdownMenuItem>
            )
          })
        )}
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
