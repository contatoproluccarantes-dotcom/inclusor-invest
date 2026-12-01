import { BackendError } from "../local/store";

// Estimates the social impact of the user's active portfolio from each
// asset's impact metrics (per R$ 1.000 invested) and its ODS goals.
export default async function calculatePlanImpact(payload, { entities, user }) {
  if (!user) throw new BackendError("Unauthorized", 401);
  const { user_id } = payload;

  if (!user_id) {
    throw new BackendError('Missing user_id', 400);
  }

  // 1. Fetch the user's portfolio
  let portfolios = [];
  try {
    portfolios = await entities.Portfolio.filter({ created_by_id: user_id });
  } catch {
    portfolios = [];
  }

  if (!portfolios || portfolios.length === 0) {
    return {
      user_id,
      plan_impact: {
        total_impact_score: 0,
        verified_impact_score: 0,
        estimated_impact_score: 0,
        total_jobs_supported: 0,
        total_people_impacted: 0,
        total_companies_supported: 0,
        portfolio_value: 0,
        inclusive_value: 0,
        inclusive_percentage: 0,
        contribution_by_cause: {},
        biggest_impact_source: null,
        assets_detail: [],
        comparison_with_recommended: "Sem carteira ativa ainda.",
        methodology_version: "v2.0-impact",
        last_updated: new Date().toISOString().split('T')[0]
      }
    };
  }

  const portfolio = portfolios[0];
  const portfolioAssets = portfolio.assets || [];
  const portfolioValue = portfolio.total_invested || portfolio.current_value || 0;

  if (portfolioAssets.length === 0 || portfolioValue === 0) {
    return {
      user_id,
      plan_impact: {
        total_impact_score: 0,
        verified_impact_score: 0,
        estimated_impact_score: 0,
        total_jobs_supported: 0,
        total_people_impacted: 0,
        total_companies_supported: 0,
        portfolio_value: portfolioValue,
        inclusive_value: 0,
        inclusive_percentage: 0,
        contribution_by_cause: {},
        biggest_impact_source: null,
        assets_detail: [],
        comparison_with_recommended: "Sem ativos na carteira.",
        methodology_version: "v2.0-impact",
        last_updated: new Date().toISOString().split('T')[0]
      }
    };
  }

  // 2. Fetch all assets for impact data
  const allAssets = await entities.Asset.list('-updated_date', 500);
  const assetMap = new Map();
  for (const a of allAssets) {
    if (a.name) assetMap.set(a.name.toLowerCase(), a);
  }

  // 3. Build assets_detail and calculate aggregates
  let totalImpact = 0;
  let verifiedImpact = 0;
  let estimatedImpact = 0;
  let totalJobsSupported = 0;
  let totalPeopleImpacted = 0;
  let totalCompaniesSupported = 0;
  let inclusiveValue = 0;
  const causeMap = {};

  const assetsDetail = [];

  for (const pa of portfolioAssets) {
    const assetName = pa.asset_name || pa.name;
    if (!assetName) continue;
    const asset = assetMap.get(assetName.toLowerCase());
    if (!asset) continue;

    const allocation = pa.allocation || 0;
    const valueInvested = portfolioValue > 0 ? (portfolioValue * allocation / 100) : 0;
    const impactPer1000 = asset.impact_per_1000 ?? 0;
    const jobsPer1000 = asset.jobs_supported_per_1000 ?? 0;
    const peoplePer1000 = asset.people_impacted_per_1000 ?? 0;

    const assetImpact = (valueInvested * impactPer1000 / 1000);
    const assetJobs = (valueInvested * jobsPer1000 / 1000);
    const assetPeople = (valueInvested * peoplePer1000 / 1000);

    totalImpact += assetImpact;
    totalJobsSupported += assetJobs;
    totalPeopleImpacted += assetPeople;

    if (asset.metric_status === "verificado") verifiedImpact += assetImpact;
    if (asset.metric_status === "estimado") estimatedImpact += assetImpact;
    if (asset.companies_inclusive_supported === 1 || asset.companies_inclusive_supported === true) totalCompaniesSupported++;

    // Inclusive value: contribution percentage applied
    const contribPct = asset.contribution_percentage ?? 0;
    if (contribPct > 0) {
      inclusiveValue += valueInvested * (contribPct / 100);
    }

    // Cause mapping from ODS goals
    let odsGoals = [];
    try {
      if (asset.ods_goals) odsGoals = JSON.parse(asset.ods_goals);
    } catch (_) {}
    for (const ods of odsGoals) {
      const cause = mapOdsToCause(ods.number);
      if (cause) {
        causeMap[cause] = (causeMap[cause] || 0) + assetImpact;
      }
    }

    assetsDetail.push({
      name: asset.name,
      value_invested: Math.round(valueInvested * 100) / 100,
      impact_per_1000: impactPer1000,
      jobs_supported: Math.round(assetJobs * 100) / 100,
      contribution_to_plan_pct: 0, // calculated after
      metric_status: asset.metric_status || "insuficiente",
      confidence_score: asset.confidence_score ?? null
    });
  }

  // 4. Calculate contribution percentages per asset
  for (const ad of assetsDetail) {
    ad.contribution_to_plan_pct = totalImpact > 0
      ? Math.round((ad.impact_per_1000 > 0
          ? (ad.value_invested * ad.impact_per_1000 / 1000) / totalImpact * 100
          : 0) * 100) / 100
      : 0;
  }

  // 5. Biggest impact source
  let biggestImpactSource = null;
  let biggestImpact = 0;
  for (const ad of assetsDetail) {
    const impact = ad.value_invested * ad.impact_per_1000 / 1000;
    if (impact > biggestImpact) {
      biggestImpact = impact;
      biggestImpactSource = ad.name;
    }
  }

  // 6. Convert cause map to percentages
  const totalCauseImpact = Object.values(causeMap).reduce((s, v) => s + v, 0);
  const contributionByCause = {};
  for (const [cause, val] of Object.entries(causeMap)) {
    contributionByCause[cause] = totalCauseImpact > 0
      ? Math.round(val / totalCauseImpact * 100)
      : 0;
  }

  // 7. Comparison with recommended plan
  const recommendedAssets = assetsDetail.filter(ad => ad.metric_status === "verificado");
  let comparisonWithRecommended;
  if (totalImpact > 0) {
    const potentialMax = assetsDetail.reduce((sum, ad) => sum + (ad.value_invested * 100 / 1000), 0);
    const pct = potentialMax > 0 ? Math.round(totalImpact / potentialMax * 100) : 0;
    comparisonWithRecommended = `Seu plano tem ${pct}% do impacto do plano recomendado`;
  } else {
    comparisonWithRecommended = "Sem dados de impacto suficientes para comparação.";
  }

  return {
    user_id,
    plan_impact: {
      total_impact_score: Math.round(totalImpact * 100) / 100,
      verified_impact_score: Math.round(verifiedImpact * 100) / 100,
      estimated_impact_score: Math.round(estimatedImpact * 100) / 100,
      total_jobs_supported: Math.round(totalJobsSupported * 100) / 100,
      total_people_impacted: Math.round(totalPeopleImpacted * 100) / 100,
      total_companies_supported: totalCompaniesSupported,
      portfolio_value: portfolioValue,
      inclusive_value: Math.round(inclusiveValue * 100) / 100,
      inclusive_percentage: portfolioValue > 0 ? Math.round(inclusiveValue / portfolioValue * 100 * 10) / 10 : 0,
      contribution_by_cause: contributionByCause,
      biggest_impact_source: biggestImpactSource,
      assets_detail: assetsDetail,
      comparison_with_recommended: comparisonWithRecommended,
      methodology_version: "v2.0-impact",
      last_updated: new Date().toISOString().split('T')[0]
    }
  };
}

function mapOdsToCause(number) {
  const map = {
    1: "Saúde",
    2: "Saúde",
    3: "Saúde",
    4: "Educação",
    5: "Saúde",
    6: "Saúde",
    7: "Sustentabilidade",
    8: "PcD",
    9: "Sustentabilidade",
    10: "PcD",
    11: "Sustentabilidade",
    12: "Sustentabilidade",
    13: "Sustentabilidade",
    14: "Sustentabilidade",
    15: "Sustentabilidade",
    16: "PcD",
    17: null
  };
  return map[number] || null;
}