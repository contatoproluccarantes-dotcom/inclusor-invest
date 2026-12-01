import { BackendError } from "../local/store";

const parseJson = (value) => {
  if (!value) return null;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

// Returns one asset with its JSON-encoded fields already parsed.
export async function getAssetDetails({ asset_id, asset_name } = {}, { entities, user }) {
  if (!user) throw new BackendError("Unauthorized", 401);
  if (!asset_id && !asset_name) throw new BackendError("Provide asset_id or asset_name", 400);

  let asset = null;
  if (asset_id) {
    asset = await entities.Asset.get(asset_id).catch(() => null);
  }
  if (!asset && asset_name) {
    const lower = asset_name.toLowerCase();
    const all = await entities.Asset.list("-updated_date", 500);
    asset = all.find((a) => a.name && a.name.toLowerCase() === lower) || null;
  }
  if (!asset) throw new BackendError("Asset not found", 404);

  const nullable = (v) => v ?? null;
  return {
    asset: {
      id: asset.id,
      name: asset.name,
      type: asset.type,
      description: asset.description,
      simple_description: asset.simple_description,
      issuer: asset.issuer,
      score_financial: nullable(asset.score_financial),
      score_pcd: nullable(asset.score_pcd),
      evidence_grade: nullable(asset.evidence_grade),
      final_score: nullable(asset.final_score),
      classification: nullable(asset.classification),
      inclusion_bullets: asset.inclusion_bullets || [],
      estimated_annual_return: nullable(asset.estimated_annual_return),
      recommendation: nullable(asset.recommendation),
      risk_level: nullable(asset.risk_level),
      expected_return: nullable(asset.expected_return),
      minimum_investment: nullable(asset.minimum_investment),
      pcd_lideranca: nullable(asset.pcd_lideranca),
      pcd_emprego: nullable(asset.pcd_emprego),
      pcd_acessibilidade: nullable(asset.pcd_acessibilidade),
      pcd_produtos: nullable(asset.pcd_produtos),
      pcd_transparencia: nullable(asset.pcd_transparencia),
      pcd_impacto: nullable(asset.pcd_impacto),
      inclusivity_explanation: nullable(asset.inclusivity_explanation),
      non_inclusive_reasons: nullable(asset.non_inclusive_reasons),
      pcd_impact_estimate: nullable(asset.pcd_impact_estimate),
      damages_avoided: nullable(asset.damages_avoided),
      score_empregabilidade_pcd: nullable(asset.score_empregabilidade_pcd),
      score_acessibilidade_digital: nullable(asset.score_acessibilidade_digital),
      score_acoes_sustentaveis: nullable(asset.score_acoes_sustentaveis),
      score_transparencia_inclusao: nullable(asset.score_transparencia_inclusao),
      score_impacto_comunidade: nullable(asset.score_impacto_comunidade),
      ods_goals: parseJson(asset.ods_goals),
      detailed_criteria: parseJson(asset.detailed_criteria),
      contribution_percentage: nullable(asset.contribution_percentage),
    },
  };
}

const ASSET_FIELDS_WITH_NULL_DEFAULT = [
  "score_pcd", "score_financial", "final_score", "estimated_annual_return", "minimum_investment",
  "pcd_lideranca", "pcd_emprego", "pcd_acessibilidade", "pcd_produtos", "pcd_transparencia", "pcd_impacto",
  "inclusivity_explanation", "non_inclusive_reasons", "pcd_impact_estimate", "damages_avoided",
  "score_empregabilidade_pcd", "score_acessibilidade_digital", "score_acoes_sustentaveis",
  "score_transparencia_inclusao", "score_impacto_comunidade", "ods_goals", "detailed_criteria",
  "contribution_percentage", "impact_per_1000", "jobs_supported_per_1000", "companies_inclusive_supported",
  "people_impacted_per_1000", "fator_inclusao", "fator_evidencia", "fator_persistencia", "fator_alcance",
  "confidence_score", "metric_status", "impact_reference", "last_impact_update",
];

export function normalizeAsset(a) {
  const data = {
    name: a.name,
    type: a.type || "tematicos",
    description: a.description || "",
    simple_description: a.simple_description || "",
    issuer: a.issuer || "",
    evidence_grade: a.evidence_grade || "C",
    classification: a.classification || "amarela",
    inclusion_bullets: a.inclusion_bullets || [],
    recommendation: a.recommendation || "recomendado_cautela",
    risk_level: String(a.risk_level || "").toLowerCase(),
    expected_return: a.expected_return || "",
    methodology_version: a.methodology_version ?? "v2.0-impact",
  };
  for (const field of ASSET_FIELDS_WITH_NULL_DEFAULT) data[field] = a[field] ?? null;
  return data;
}

// Imports or refreshes the asset catalogue (by name) from an analysis batch.
export async function syncAssets({ assets, version, source } = {}, { entities, user }) {
  if (!Array.isArray(assets) || assets.length === 0) throw new BackendError('Missing or empty "assets" array', 400);
  if (!version || !source) throw new BackendError('Missing "version" or "source"', 400);

  let created = 0;
  let updated = 0;
  const existing = await entities.Asset.list(undefined, 5000);
  for (const a of assets) {
    if (!a.name) continue;
    const data = normalizeAsset(a);
    const match = existing.find((e) => e.name === a.name);
    if (match) {
      await entities.Asset.update(match.id, data);
      updated++;
    } else {
      await entities.Asset.create(data);
      created++;
    }
  }

  if (user) {
    await entities.History.create({
      type: "carteira",
      description: `Atualização da base de ativos (${version})`,
      reason: `${assets.length} ativo(s) processado(s): ${created} criado(s), ${updated} atualizado(s).`,
    });
  }

  return { success: true, assets_synced: assets.length, assets_created: created, assets_updated: updated };
}
