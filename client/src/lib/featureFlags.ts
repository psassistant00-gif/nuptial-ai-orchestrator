export const featureFlags = {
  labs: import.meta.env.VITE_ENABLE_LABS === "true",
  legacy: import.meta.env.VITE_ENABLE_LEGACY === "true",
  securityWatermark: import.meta.env.VITE_ENABLE_SECURITY_WATERMARK === "true",
};

