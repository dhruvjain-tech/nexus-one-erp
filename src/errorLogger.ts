/**
 * Centralized Error Logging System
 */

export interface AppErrorLog {
  id: string;
  moduleName: string;
  message: string;
  stack?: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  userRole?: string;
}

// In-memory array to store captured errors dynamically for statistics cards in the current session
const sessionErrorLogs: AppErrorLog[] = [];

/**
 * Logs a runtime error to the centralized backend audit trail and local session cache
 */
export async function logAppError(
  moduleName: string,
  error: Error,
  userContext?: { name?: string; role?: string; email?: string }
): Promise<AppErrorLog> {
  const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const timestamp = new Date().toISOString();

  const errorLog: AppErrorLog = {
    id: errorId,
    moduleName,
    message: error.message || String(error),
    stack: error.stack,
    timestamp,
    userName: userContext?.name || "Anonymous User",
    userRole: userContext?.role || "GUEST",
  };

  // 1. Maintain in session state for live stats
  sessionErrorLogs.unshift(errorLog);

  // 2. Also save to localStorage for persistence across tab loads
  try {
    const historical = JSON.parse(localStorage.getItem("nexus_error_logs") || "[]");
    historical.unshift(errorLog);
    // Keep last 100 errors
    localStorage.setItem("nexus_error_logs", JSON.stringify(historical.slice(0, 100)));
  } catch (e) {
    console.error("Failed to write error to localStorage", e);
  }

  // 3. Post to the backend Audit Log automatically
  try {
    await fetch("/api/audit-trail/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userName: userContext?.name || "Anonymous User",
        userRole: userContext?.role || "GUEST",
        module: moduleName,
        actionType: "CRITICAL_ERROR",
        details: `Crashed with [ID: ${errorId}] Msg: ${errorLog.message}`,
        created_at: timestamp,
      }),
    });
  } catch (apiError) {
    console.error("Failed to post error logs to backend audit endpoint", apiError);
  }

  return errorLog;
}

/**
 * Retrieves error logs stored locally in the current browser session or cache
 */
export function getSavedErrorLogs(): AppErrorLog[] {
  try {
    const local = JSON.parse(localStorage.getItem("nexus_error_logs") || "[]");
    return [...sessionErrorLogs, ...local].filter(
      (v, i, a) => a.findIndex((t) => t.id === v.id) === i
    );
  } catch {
    return sessionErrorLogs;
  }
}

/**
 * Clears error log records cached locally
 */
export function clearSavedErrorLogs(): void {
  sessionErrorLogs.length = 0;
  localStorage.removeItem("nexus_error_logs");
}
