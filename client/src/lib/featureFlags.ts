export const featureFlags = {
  labs: import.meta.env.VITE_ENABLE_LABS === "true",
  legacy: import.meta.env.VITE_ENABLE_LEGACY === "true",
  guestExperience: import.meta.env.VITE_ENABLE_GUEST_EXPERIENCE === "true",
  couplePortal: import.meta.env.VITE_ENABLE_COUPLE_PORTAL === "true",
  securityWatermark: import.meta.env.VITE_ENABLE_SECURITY_WATERMARK === "true",
};

