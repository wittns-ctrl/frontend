import { ArrowRight, KeyRound } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthCard } from "../components/auth/AuthCard";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthAlert, AuthSubmitButton } from "../components/auth/FormField";
import { PasswordInput } from "../components/auth/PasswordInput";
import { resetPassword } from "../lib/authApi";
import { passwordStrength, passwordsMatch } from "../lib/authValidation";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    const strength = passwordStrength(password);
    if (!strength.valid) next.password = strength.message;
    if (!passwordsMatch(password, confirmPassword)) {
      next.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    const result = await resetPassword(token, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => navigate("/login"), 2500);
  };

  if (!token) {
    return (
      <AuthLayout>
        <AuthCard
          title="Invalid reset link"
          subtitle="This password reset link is missing or malformed."
        >
          <AuthAlert variant="error">
            Please request a new password reset link and try again.
          </AuthAlert>
          <Link to="/forgot-password" className="mt-6 block w-full text-center btn-accent !py-3.5">
            Request new link
          </Link>
        </AuthCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthCard
        title="Set a new password"
        subtitle="Choose a strong password you haven't used on AdaptLearn before."
        footer={
          <>
            <Link
              to="/login"
              className="text-violet-600 dark:text-violet-400 font-medium hover:underline"
            >
              Back to sign in
            </Link>
          </>
        }
      >
        {success ? (
          <AuthAlert variant="success">
            Your password has been updated. Redirecting you to sign in…
          </AuthAlert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && <AuthAlert variant="error">{error}</AuthAlert>}

            <PasswordInput
              id="reset-password"
              label="New password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              hint="At least 8 characters with uppercase, lowercase, and a number."
            />

            <PasswordInput
              id="reset-confirm-password"
              label="Confirm new password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={fieldErrors.confirmPassword}
            />

            <AuthSubmitButton loading={loading}>
              <KeyRound className="h-4 w-4" />
              Update password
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
