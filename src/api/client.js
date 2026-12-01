import { createLocalBackend } from "./local";
import { functions } from "./functions";
import { createAgents } from "./agents";
import { normalizeAsset } from "./functions/assets";
import sampleAssets from "./seed/sampleAssets.json";

// Entity schemas live in ./schemas, one JSON Schema file per collection.
const schemaModules = import.meta.glob("./schemas/*.json", { eager: true, import: "default" });
const schemas = Object.fromEntries(
  Object.entries(schemaModules)
    .map(([path, schema]) => [path.split("/").pop().replace(".json", ""), schema])
    .filter(([name]) => name !== "User")
);

export const backend = createLocalBackend({
  namespace: "inclusor-invest",
  schemas,
  functions,
  createAgents,
  // Loads the asset catalogue the first time the app opens on a device.
  seed: {
    version: 1,
    async run({ entities }) {
      const existing = await entities.Asset.list(undefined, 1);
      if (existing.length > 0) return;
      await entities.Asset.bulkCreate(sampleAssets.map(normalizeAsset));
    },
  },
});

export default backend;
