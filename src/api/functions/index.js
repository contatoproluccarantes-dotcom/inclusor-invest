import calculatePlanImpact from "./calculatePlanImpact";
import { getAssetDetails, syncAssets } from "./assets";
import { getWelcomeContent, saveWelcomeContent } from "./welcome";

// Named operations the pages call through backend.functions.invoke(name, payload).
export const functions = {
  calculatePlanImpact,
  getAssetDetails,
  getWelcomeContent,
  saveWelcomeContent,
  syncAssets,
};
