/**
 * Which DIGIT platform the app talks to.
 *
 * DIGIT 3.0 has no 2.9 routes for MDMS, access control, user search, localization and filestore.
 * An app on DIGIT 3.0 sets DIGIT_PLATFORM_VERSION: "3.0" in its globalConfigs. Without it, every
 * call stays as it was.
 */
export const isDigit3 = () => String(window?.globalConfigs?.getConfig?.("DIGIT_PLATFORM_VERSION") || "").startsWith("3");
