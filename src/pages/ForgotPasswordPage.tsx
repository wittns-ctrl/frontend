import { ArrowRight, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/auth/AuthCard";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthAlert, AuthSubmitButton, TextInput } from "../components/auth/FormField";
import { requestPasswordReset } from "../lib/authApi";
import { isValidEmail } from "../lib/authValidation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldError("");

    if (!email.trim()) {
      setFieldError("Email is required.");
      return;
    }
    if (!isValidEmail(email)) {
      setFieldError("Enter a valid email address.");
      return;
    }

    setLoading(true);
    const result = await requestPasswordReset(email.trim());
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSent(true);
  };

  return (
    <AuthLayout>
      <AuthCard
        title="Forgot password?"
        subtitle="Enter the email linked to your account and we'll send you a reset link."
        footer={
          <>
            Remember your password?{" "}
            <Link
              to="/login"
              className="text-violet-600 dark:text-violet-400 font-medium hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        {sent ? (
          <div className="space-y-5">
            <AuthAlert variant="success">
              If an account exists for <strong>{email}</strong>, you will receive a password
              reset link shortly. Check your inbox and spam folder.
            </AuthAlert>
            <Link to="/login" className="block w-full text-center btn-secondary !py-3.5">
              Return to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && <AuthAlert variant="error">{error}</AuthAlert>}

            <TextInput
              id="forgot-email"
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError}
            />

            <AuthSubmitButton loading={loading}>
              <Mail className="h-4 w-4" />
              Send reset link
            </AuthSubmitButton>
          </form>
        )}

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
