import React, { useState, useEffect, useCallback } from "react";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { backend } from "@/api/client";
import OnboardingView from "@/components/dashboard/OnboardingView";
import EstablishedView from "@/components/dashboard/EstablishedView";
import { usePreviewMode } from "@/lib/previewContext";
import { useAuth } from "@/lib/AuthContext";
import { Navigate } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth();
  const { previewMode } = usePreviewMode();
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  const loadData = useCallback(async () => {
    try {
      const fetchAll = isAdmin && previewMode === "established";
      const query = fetchAll ? {} : { created_by_id: user.id };
      const portfolioQuery = fetchAll ? { status: "active" } : { ...query, status: "active" };
      const profiles = await backend.entities.InvestorProfile.filter(query);
      if (profiles.length > 0) setProfile(profiles[0]);
      const portfolios = await backend.entities.Portfolio.filter(portfolioQuery);
      if (portfolios.length > 0) setPortfolio(portfolios[0]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user.id, previewMode, isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-mBorder border-t-accentBlue rounded-full animate-spin" />
      </div>
    );
  }

  // "onboarding" preview forces the new-user view; "established" forces established
  const effectiveProfile = previewMode === "onboarding" ? null : profile;

  const isEstablished = previewMode === "auto"
    ? effectiveProfile?.onboarding_complete
    : previewMode === "established";

  if (previewMode === "auto" && !effectiveProfile?.onboarding_complete && !isAdmin) {
    return <Navigate to="/chat" replace />;
  }

  return (
    <PullToRefresh onRefresh={loadData}>
    <div className="relative">
      {isEstablished ? (
        <EstablishedView user={user} portfolio={portfolio} profile={effectiveProfile} />
      ) : (
        <OnboardingView />
      )}
    </div>
    </PullToRefresh>
  );
}