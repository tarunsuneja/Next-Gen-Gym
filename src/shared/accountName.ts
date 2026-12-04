export function accountName(user: { email?: string; user_metadata?: Record<string, unknown> } | null): string {
  if (!user) return "";
  for (const key of ["full_name", "name", "display_name"]) {
    const value = user.user_metadata?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return user.email || "Account";
}

export function shortAccountName(user: { user_metadata?: Record<string, unknown> } | null): string {
  if (!user) return "";
  for (const key of ["display_name", "full_name", "name"]) {
    const value = user.user_metadata?.[key];
    if (typeof value === "string" && value.trim() && !value.includes("@"))
      return value.trim().split(/\s+/)[0];
  }
  return "";
}

export function accountInitials(value: string): string {
  const name = value.split("@")[0];
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => Array.from(part)[0]).join("").toLocaleUpperCase() || "U";
}
