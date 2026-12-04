// Central non-secret runtime configuration with safe defaults for local portfolio demos.
export const ADMIN_BASE_PATH = (import.meta.env.VITE_ADMIN_PATH || "/admin").replace(/\/+$/, "");
