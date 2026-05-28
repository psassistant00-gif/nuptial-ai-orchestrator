export const SELECTED_WEDDING_ID_KEY = "pspl:selectedWeddingId";

export function getSelectedWeddingId() {
  try {
    return localStorage.getItem(SELECTED_WEDDING_ID_KEY) || "";
  } catch {
    return "";
  }
}

export function setSelectedWeddingId(id: string | number) {
  try {
    localStorage.setItem(SELECTED_WEDDING_ID_KEY, String(id));
  } catch {
    // localStorage can be unavailable in restricted browser contexts.
  }
}
