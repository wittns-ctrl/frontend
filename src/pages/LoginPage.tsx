import { ArrowRight, LogIn } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/auth/AuthCard";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthAlert, AuthSubmitButton, TextInput } from "../components/auth/FormField";
import { PasswordInput } from "../components/auth/PasswordInput";
import { loginUser } from "../lib/authApi";
import { isValidEmail } from "../lib/authValidation";
import { useAuth } from "../context/AuthContext";
import { ROLE_DASHBOARD } from "../types/user";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (isAuthenticated && user && user.emailVerified !== false) {
      navigate(ROLE_DASHBOARD[user.role], { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("studz-remember-email");
    if (saved) {
      setEmail(saved);
      setRemember(true);
    }
  }, []);

  const validate = () => {
    const next: typeof fieldErrors = {};
    if (!email.trim()) next.email = "Email is required.";
    else if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    const result = await loginUser(email, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    if (!result.user.emailVerified) {
      const params = new URLSearchParams({ email: result.user.email });
      navigate(`/verify-email?${params.toString()}`);
      return;
    }

    login(result.user, result.token);

    if (remember) {
      localStorage.setItem("studz-remember-email", email);
    } else {
      localStorage.removeItem("studz-remember-email");
    }

    navigate(ROLE_DASHBOARD[result.user.role]);
  };

  return (
    <AuthLayout>
      <AuthCard
        title="Sign in to AdaptLearn"
        subtitle="Secure authentication for students, teachers, and administrators. Access is restricted by role."
        footer={
          <>
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="text-violet-600 dark:text-violet-400 font-medium hover:underline"
            >
              Create one
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && (
            <AuthAlert variant="error">
              {error}
              {error.toLowerCase().includes("verify") && (
                <p className="mt-2">
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(email.trim())}`}
                    className="font-medium underline"
                  >
                    Resend verification email
                  </Link>
                </p>
              )}
            </AuthAlert>
          )}

          <TextInput
            id="login-email"
            label="Email address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
          />

          <PasswordInput
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
          />

          <div className="flex items-center justify-between gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-zinc-300 dark:border-white/20 text-violet-600 focus:ring-violet-500/40"
              />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="text-violet-600 dark:text-violet-400 hover:underline font-medium shrink-0"
            >
              Forgot password?
            </Link>
          </div>

          <AuthSubmitButton loading={loading}>
            <LogIn className="h-4 w-4" />
            Sign in
          </AuthSubmitButton>
        </form>

        <p className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
          >
            <ArrowRight className="h-3.5 w-3.5 rotate-180" />
            Back to home
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
}
