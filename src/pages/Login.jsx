import LoginForm from "../components/auth/LoginForm";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-muted/40 px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-xl p-8 space-y-6">
        <div className="text-center">
          {/* Optional logo */}
          {/* <img src="/logo.svg" alt="Logo" className="mx-auto mb-4 h-10" /> */}
          <h1 className="text-3xl font-bold tracking-tight text-card-foreground">Welcome Back</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Enter your credentials to access your account
          </p>
        </div>
     <LoginForm />

        <p className="text-center text-sm text-muted-foreground">
          By continuing, you agree to our{" "}
          <a
            href="/"
            className="underline underline-offset-4 hover:text-primary"
          >
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            href="/"
            className="underline underline-offset-4 hover:text-primary"
          >
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}
