/**
 * Frontend audit logging helper
 */

export interface AuditLogParams {
  userName: string;
  userRole: string;
  module: string;
  actionType: string;
  details: string;
}

/**
 * Sends a structured audit log entry directly to the backend database
 */
export async function logAuditAction({
  userName,
  userRole,
  module,
  actionType,
  details,
}: AuditLogParams): Promise<boolean> {
  try {
    const res = await fetch("/api/audit-trail/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userName,
        userRole,
        module,
        actionType,
        details,
        created_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Failed to log audit action on server:", err);
    return false;
  }
}
