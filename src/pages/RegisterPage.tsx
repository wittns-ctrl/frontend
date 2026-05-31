import { ArrowRight, ShieldCheck, UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/auth/AuthCard";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthAlert, AuthSubmitButton, SelectInput, TextInput } from "../components/auth/FormField";
import { SchoolSelector } from "../components/shared/SchoolSelector";
import { PasswordInput } from "../components/auth/PasswordInput";
import { registerUser } from "../lib/authApi";
import { getConfirmationHint, roleRequiresConfirmation } from "../lib/roleConfirmationCodes";
import { isValidEmail, passwordStrength, passwordsMatch } from "../lib/authValidation";

type RegisterRole = "student" | "teacher" | "admin" | "superadmin";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RegisterRole>("student");
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [roleConfirmationId, setRoleConfirmationId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const needsConfirmation = roleRequiresConfirmation(role);

  const validate = () => {
    const next: Record<string, string> = {};
    const namePattern = /^[a-zA-ZÀ-ÿ'\-\s]{2,}$/;

    if (!displayName.trim()) next.displayName = "Choose a display name for your account.";
    else if (displayName.trim().length < 3) next.displayName = "Display name must be at least 3 characters.";

    if (!firstName.trim()) next.firstName = "Legal first name is required.";
    else if (!namePattern.test(firstName.trim())) next.firstName = "Use letters only (min. 2 characters).";

    if (!lastName.trim()) next.lastName = "Legal last name is required.";
    else if (!namePattern.test(lastName.trim())) next.lastName = "Use letters only (min. 2 characters).";

    if (!email.trim()) next.email = "Email is required.";
    else if (!isValidEmail(email)) next.email = "Enter a valid email address.";

    const strength = passwordStrength(password);
    if (!strength.valid) next.password = strength.message;
    if (!passwordsMatch(password, confirmPassword)) {
      next.confirmPassword = "Passwords do not match.";
    }

    if ((role === "student" || role === "admin") && !schoolId) {
      next.school = "Please select your school.";
    }

    if (needsConfirmation && !roleConfirmationId.trim()) {
      next.roleConfirmationId = "Enter the confirmation ID for this role.";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    const result = await registerUser({
      displayName: displayName.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      role,
      schoolId: role === "superadmin" ? null : schoolId,
      roleConfirmationId: needsConfirmation ? roleConfirmationId.trim() : undefined,
    });
    setLoading(false);

    if (!result.ok) {
      setError("message" in result ? result.message : "Registration failed.");
      return;
    }

    const params = new URLSearchParams({
      email: email.trim(),
      sent: "1",
    });
    navigate(`/verify-email?${params.toString()}`);
  };

  const showSchool = role === "student" || role === "admin";

  return (
    <AuthLayout>
      <AuthCard
        title="Create your account"
        subtitle="Pick a display name others will see, your legal name, and your role. Privileged roles need a confirmation ID from an administrator."
        footer={
          <>
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-violet-600 dark:text-violet-400 font-medium hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && <AuthAlert variant="error">{error}</AuthAlert>}

          <TextInput
            id="register-display-name"
            label="Display name"
            name="displayName"
            autoComplete="nickname"
            placeholder="e.g. Aline_Math, JeanPaul_T"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            error={fieldErrors.displayName}
            hint="This is the name shown on your profile and dashboard — choose something you recognize."
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput
              id="register-first-name"
              label="Legal first name"
              name="firstName"
              autoComplete="given-name"
              placeholder="Jane"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={fieldErrors.firstName}
            />
            <TextInput
              id="register-last-name"
              label="Legal last name"
              name="lastName"
              autoComplete="family-name"
              placeholder="Doe"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={fieldErrors.lastName}
            />
          </div>

          <TextInput
            id="register-email"
            label="Email address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
          />

          <SelectInput
            id="register-role"
            label="Account role"
            name="role"
            value={role}
            onChange={(e) => {
              const next = e.target.value as RegisterRole;
              setRole(next);
              if (next === "superadmin") setSchoolId(null);
              setRoleConfirmationId("");
            }}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">School administrator</option>
            <option value="superadmin">Super administrator (all schools)</option>
          </SelectInput>

          {needsConfirmation && (
            <div className="p-4 rounded-xl border border-violet-500/25 bg-violet-500/5">
              <TextInput
                id="register-role-confirm"
                label="Role confirmation ID"
                name="roleConfirmationId"
                placeholder="Enter ID from your administrator"
                value={roleConfirmationId}
                onChange={(e) => setRoleConfirmationId(e.target.value)}
                error={fieldErrors.roleConfirmationId}
              />
              <p className="text-xs text-zinc-500 mt-2 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                {getConfirmationHint(role)}
              </p>
            </div>
          )}

          {showSchool && (
            <div>
              <SchoolSelector value={schoolId} onChange={setSchoolId} optional={false} searchable />
              {fieldErrors.school && (
                <p className="mt-1.5 text-xs text-red-500">{fieldErrors.school}</p>
              )}
            </div>
          )}

          {role === "teacher" && (
            <SchoolSelector value={schoolId} onChange={setSchoolId} optional searchable />
          )}

          <PasswordInput
            id="register-password"
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            hint="At least 8 characters with uppercase, lowercase, and a number."
          />

          <PasswordInput
            id="register-confirm-password"
            label="Confirm password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldErrors.confirmPassword}
          />

          <AuthSubmitButton loading={loading}>
            <UserPlus className="h-4 w-4" />
            Create account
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
