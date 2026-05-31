export function roleRequiresConfirmation(role: string) {
  return role === "teacher" || role === "admin" || role === "superadmin";
}

export function getConfirmationHint(role: string) {
  if (role === "teacher") return "Ask your school or platform admin for the teacher confirmation ID.";
  if (role === "admin") return "School administrators need an ID issued by a super administrator.";
  if (role === "superadmin") return "Super administrator IDs are issued by the platform owner only.";
  return "";
}

export function validateDisplayName(name: string): { ok: true } | { ok: false; message: string } {
  const trimmed = name.trim();
  if (trimmed.length < 3) {
    return { ok: false, message: "Display name must be at least 3 characters." };
  }
  if (trimmed.length > 32) {
    return { ok: false, message: "Display name must be 32 characters or fewer." };
  }
  if (!/^[a-zA-Z0-9À-ÿ][a-zA-Z0-9À-ÿ._\-\s]{2,31}$/.test(trimmed)) {
    return {
      ok: false,
      message: "Use letters, numbers, spaces, dots, underscores, or hyphens only.",
    };
  }
  return { ok: true };
}
