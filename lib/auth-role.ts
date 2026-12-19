export type UserRole = "customer" | "member" | "admin";

export function canAccessDashboard(role?: string | null): boolean {
  return role === "admin" || role === "member";
}

export function getDefaultRouteForRole(role?: string | null): string {
  return canAccessDashboard(role) ? "/dashboard" : "/my-account";
}
