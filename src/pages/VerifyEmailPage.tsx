import { ArrowRight, CheckCircle2, Mail, RefreshCw } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthCard } from "../components/auth/AuthCard";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthAlert, AuthSubmitButton, TextInput } from "../components/auth/FormField";
import { resendVerification, verifyEmail } from "../lib/authApi";
import { isValidEmail } from "../lib/authValidation";

type VerifyState = "pending" | "verifying" | "success" | "error";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const emailParam = searchParams.get("email") ?? "";
  const fromRegistration = searchParams.get("sent") === "1";

  const [state, setState] = useState<VerifyState>(token ? "verifying" : "pending");
  const [errorMessage, setErrorMessage] = useState("");
  const [email, setEmail] = useState(emailParam);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState<{
    variant: "success" | "info";
    text: string;
  } | null>(null);
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    (async () => {
      const result = await verifyEmail(token);
      if (cancelled) return;
      if (result.ok) {
        setState("success");
      } else {
        setState("error");
        setErrorMessage(result.message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError("");
    setResendMessage(null);

    if (!email.trim()) {
      setFieldError("Email is required.");
      return;
    }
    if (!isValidEmail(email)) {
      setFieldError("Enter a valid email address.");
      return;
    }

    setResendLoading(true);
    const result = await resendVerification(email.trim());
    setResendLoading(false);

    if (!result.ok) {
      setResendMessage({ variant: "info", text: result.message });
      return;
    }

    if (result.alreadyVerified) {
      setResendMessage({
        variant: "info",
        text: "This email is already verified. You can sign in to your account.",
      });
      return;
    }

    if (result.sent) {
      setResendMessage({
        variant: "success",
        text: "If an account exists for this email and it is not yet verified, we sent a new link.",
      });
    } else {
      setResendMessage({
        variant: "info",
        text: "If an account exists for this email and is not verified, check your inbox shortly.",
      });
    }
  };

  if (state === "verifying") {
    return (
      <AuthLayout>
        <AuthCard title="Verifying your email" subtitle="Please wait while we confirm your account.">
          <div className="flex flex-col items-center gap-4 py-6">
            <span className="h-10 w-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin purple-blur-ring" />
            <p className="text-sm text-zinc-600 dark:text-zinc-400">This only takes a moment…</p>
          </div>
        </AuthCard>
      </AuthLayout>
    );
  }

  if (state === "success") {
    return (
      <AuthLayout>
        <AuthCard title="Email verified" subtitle="Your account is ready. You can now sign in and start learning.">
          <div className="space-y-5">
            <div className="flex justify-center">
              <CheckCircle2 className="h-14 w-14 text-violet-500 dark:text-violet-400 purple-blur-text" />
            </div>
            <AuthAlert variant="success">
              Your email has been verified successfully. Welcome to Studz!
            </AuthAlert>
            <Link to="/login" className="block w-full text-center btn-accent !py-3.5">
              Continue to sign in
            </Link>
          </div>
        </AuthCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthCard
        title={state === "error" ? "Verification failed" : "Verify your email"}
        subtitle={
          state === "error"
            ? "We couldn't verify your email address with this link."
            : "Use the link in your email, or request a new one below."
        }
        footer={
          <>
            Already verified?{" "}
            <Link
              to="/login"
              className="text-violet-600 dark:text-violet-400 font-medium hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        <div className="space-y-5">
          {state === "error" && <AuthAlert variant="error">{errorMessage}</AuthAlert>}

          {fromRegistration && state === "pending" && !resendMessage && (
            <AuthAlert variant="info">
              If you just registered, check <strong>{emailParam || "your inbox"}</strong> for a
              message from Studz with a verification link (expires in 24 hours).
            </AuthAlert>
          )}

          {resendMessage && (
            <AuthAlert variant={resendMessage.variant}>{resendMessage.text}</AuthAlert>
          )}

          <form onSubmit={handleResend} className="space-y-5">
            <TextInput
              id="verify-email"
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError}
            />

            <AuthSubmitButton loading={resendLoading}>
              {state === "error" ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Send new verification link
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  Resend verification email
                </>
              )}
            </AuthSubmitButton>
          </form>
        </div>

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
