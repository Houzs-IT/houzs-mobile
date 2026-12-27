export const SENT = { status: "sent" };
export const DEAD = { status: "dead" };
export const NOT_CONFIGURED = { status: "not_configured" };
export const failed = (reason) => ({ status: "failed", reason });
export const TIMEOUT_MS = 5000;
