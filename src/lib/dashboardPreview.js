// Read preview mode from localStorage so it survives page reloads
export function getPreviewMode() {
  try {
    return localStorage.getItem("dashboard_preview") || "auto";
  } catch {
    return "auto";
  }
}

export function setPreviewMode(mode) {
  try {
    localStorage.setItem("dashboard_preview", mode);
  } catch {
    // ignore
  }
}