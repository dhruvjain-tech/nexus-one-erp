import { ERPRole } from "./roles";
import { ERPPermission, ROLE_PERMISSIONS } from "./permissions";

/**
 * Normalizes any role string (legacy or new) to one of the definitive ERPRole values
 */
export function normalizeRole(role: string | undefined): ERPRole {
  if (!role) return ERPRole.AUDITOR;

  const normalized = role.toUpperCase().replace(/\s+/g, "_");
  
  // Direct matches
  if (normalized === "SYS_CEO" || normalized === "SUPER_ADMIN" || normalized === "CEO") {
    return ERPRole.SYS_CEO;
  }
  if (normalized === "CFO" || normalized === "FINANCE_MANAGER") {
    return ERPRole.CFO;
  }
  if (normalized === "ACCOUNTANT" || normalized === "EMPLOYEE") {
    return ERPRole.ACCOUNTANT;
  }
  if (normalized === "AUDITOR") {
    return ERPRole.AUDITOR;
  }

  // Fallbacks
  return ERPRole.AUDITOR;
}

/**
 * Checks if a user has a specific role or belongs to a list of roles
 */
export function hasRole(currentRole: string, targetRoleOrRoles: string | string[]): boolean {
  const normCurrent = normalizeRole(currentRole);
  const targets = Array.isArray(targetRoleOrRoles) ? targetRoleOrRoles : [targetRoleOrRoles];
  const normalizedTargets = targets.map(r => normalizeRole(r));
  return normalizedTargets.includes(normCurrent);
}

/**
 * Checks if a role has the given specific permission
 */
export function hasPermission(role: string, permission: ERPPermission): boolean {
  const normRole = normalizeRole(role);
  const permissions = ROLE_PERMISSIONS[normRole] || [];
  
  // SYS_CEO (FULL_ACCESS) has all permissions
  if (permissions.includes(ERPPermission.FULL_ACCESS)) {
    return true;
  }

  return permissions.includes(permission);
}

/**
 * Checks if a user with a given role can access a particular navigation module
 */
export function canAccessModule(role: string, tabId: string): boolean {
  const normRole = normalizeRole(role);

  // SYS_CEO has full access
  if (normRole === ERPRole.SYS_CEO) return true;

  switch (tabId) {
    case "launchpad":
    case "ai-copilot":
    case "boardroom":
    case "system-health":
    case "workflow-engine":
      return true; // accessible by all

    case "finance":
      // SYS_CEO, CFO, ACCOUNTANT, AUDITOR can all access Finance FICO, but with varying write rights.
      return true;

    case "analytics":
      // CFO, SYS_CEO, AUDITOR can view analytics
      return normRole === ERPRole.CFO || normRole === ERPRole.AUDITOR;

    case "recovery-center":
      // SYS_CEO can access recovery center (Audit logs) - already granted globally
      // AUDITOR can read logs too as they can view all finance logs
      return normRole === ERPRole.AUDITOR;

    case "company-management":
    case "sales":
    case "procurement":
    case "inventory":
    case "production":
    case "hr":
    case "hana-intelligence":
    case "strategy-simulator":
    case "autonomous-operations":
    case "org-memory":
    case "coding-graph":
    case "digital-twin":
    case "command-search":
    case "developer-portal":
      // Standard modules blocked for CFO, ACCOUNTANT, AUDITOR as per the checklist
      // "SYS_CEO: Full access to every module ... CFO: Access Finance FICO, View Analytics ... Accountant: Access Ledger, Journal, Payables, Receivables ..."
      return false;

    default:
      return false;
  }
}

/**
 * Checks if a user role can perform a specific operation
 */
export function canPerformAction(role: string, permission: ERPPermission): boolean {
  return hasPermission(role, permission);
}
