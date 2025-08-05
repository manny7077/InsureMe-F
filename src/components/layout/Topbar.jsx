"use client"

import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { useUser } from "@/context/UserContext"
import { useAuth } from "@/hooks/useAuth"
import { ThemeToggle } from "../ui/theme-toggle"
import { NotificationBell } from "../ui/notification-bell"
import { toast } from "sonner"

export default function Topbar() {
  const navigate = useNavigate()
  const { user } = useUser()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    navigate("/")
  }

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Hi, {user ? `${user.first_name} ${user.last_name}` : "User"}</span>
        <ThemeToggle />
        <NotificationBell />
        <Button variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  )
}
