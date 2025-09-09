
import SignupForm from "../components/auth/SignUpForm"
import { ShieldCheck } from "lucide-react"

export default function Signup() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-muted/40 px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">insureME</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Your trusted insurance partner</p>
        </div>

        {/* Signup Form */}
        <SignupForm />
      </div>
    </div>
  )
}
