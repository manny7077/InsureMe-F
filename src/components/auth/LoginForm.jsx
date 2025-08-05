"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../hooks/useAuth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function LoginForm() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = await login(username, password)

      if (result) {
        // Check if user is an insurer
        const isInsurer = result.user?.role === "Insurer" || result.user?.groups?.includes("Insurer")

        // Show success toast
        toast.success(`Welcome back, ${result.user?.first_name || result.user?.username}!`, {
          description: isInsurer ? "Redirecting to Claims Management..." : "Redirecting to Dashboard...",
          duration: 3000,
        })

        // Small delay to show the toast before navigation
        setTimeout(() => {
          if (isInsurer) {
            navigate("/dashboard/claims-management")
          } else {
            navigate("/dashboard")
          }
        }, 500)
      } else {
        // Show error toast for failed login
        toast.error("Login failed", {
          description: "Invalid username or password. Please try again.",
          duration: 4000,
        })
      }
    } catch (err) {
      // Additional error handling if needed
      toast.error("Login failed", {
        description: "Something went wrong. Please try again.",
        duration: 4000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
          autoComplete="username"
          required
          disabled={isLoading}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          required
          disabled={isLoading}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          "Login"
        )}
      </Button>
    </form>
  )
}
