"use client"

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Login from "./pages/Login"
import Signup from "./pages/SignUp"
import DashboardLayout from "./components/layout/DashboardLayout"
import Dashboard from "./pages/Dashboard"
import Policies from "./pages/Policies"
import PolicyDetail from "./pages/PolicyDetail"
import MyPolicies from "./pages/MyPolicies"
import Claims from "./pages/Claims"
import { UserProvider, useUser } from "@/context/UserContext"
import { ThemeProvider } from "@/context/ThemeContext"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "sonner"
import Transactions from "./pages/Transactions"
import ClaimsManagement from "./pages/ClaimsManagement"
import AnalyticsDashboard from "./pages/AnalyticsDashboard"

// Protected Route Component
function ProtectedRoute({ children, requiredRole = null }) {
  const { user, loading } = useUser()

  if (loading) return <div className="p-10">Loading...</div>

  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/" replace />
  }

  // If specific role required, check it
  if (requiredRole) {
    const hasRequiredRole = user.role === requiredRole || user.groups?.includes(requiredRole)
    if (!hasRequiredRole) {
      // Redirect to appropriate dashboard based on user role
      const isInsurer = user.role === "Insurer" || user.groups?.includes("Insurer")
      return <Navigate to={isInsurer ? "/dashboard/claims-management" : "/dashboard"} replace />
    }
  }

  return children
}

// Public Route Component (for login page)
function PublicRoute({ children }) {
  const { user, loading } = useUser()

  if (loading) return <div className="p-10">Loading...</div>

  // If user is logged in, redirect to appropriate dashboard
  if (user) {
    const isInsurer = user.role === "Insurer" || user.groups?.includes("Insurer")
    return <Navigate to={isInsurer ? "/dashboard/claims-management" : "/dashboard"} replace />
  }

  return children
}

function AppShell() {
  const { loading } = useUser()

  if (loading) return <div className="p-10">Loading...</div>

  return (
    <>
      <Routes>
        {/* Public route - login page */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Public route - signup page */}
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        {/* Protected dashboard routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <SidebarProvider>
                <DashboardLayout />
              </SidebarProvider>
            </ProtectedRoute>
          }
        >
          {/* Regular user routes */}
          <Route index element={<Dashboard />} />
          <Route path="policies" element={<Policies />} />
          <Route path="policies/:id" element={<PolicyDetail />} />
          <Route path="my-policies" element={<MyPolicies />} />
          <Route path="claims" element={<Claims />} />
          <Route path="transactions" element={<Transactions />} />

          {/* Insurer-only routes */}
          <Route
            path="claims-management"
            element={
              <ProtectedRoute requiredRole="Insurer">
                <ClaimsManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <ProtectedRoute requiredRole="Insurer">
                <AnalyticsDashboard />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Catch all route - redirect to appropriate dashboard */}
        <Route
          path="*"
          element={
            <ProtectedRoute>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster richColors position="top-right" />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider defaultTheme="system" storageKey="insurance-portal-theme">
        <UserProvider>
          <AppShell />
        </UserProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
