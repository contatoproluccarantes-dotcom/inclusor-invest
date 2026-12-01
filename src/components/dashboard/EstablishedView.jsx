import React from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MainCards from "@/components/dashboard/MainCards";
import SecondaryCards from "@/components/dashboard/SecondaryCards";
import GrowthChart from "@/components/dashboard/GrowthChart";
import CategoryBlocks from "@/components/dashboard/CategoryBlocks";
import NextStepsSection from "@/components/dashboard/NextStepsSection";
import SyncStatus from "@/components/dashboard/SyncStatus";
import FloatingAIButton from "@/components/dashboard/FloatingAIButton";
import ImpactMetrics from "@/components/dashboard/ImpactMetrics";
import RecommendationsPanel from "@/components/dashboard/RecommendationsPanel";

export default function EstablishedView({ user, portfolio, profile }) {
  return (
    <>
      <DashboardHeader user={user} portfolio={portfolio} />
      <MainCards portfolio={portfolio} profile={profile} />
      <div className="mt-4">
        <ImpactMetrics user={user} portfolio={portfolio} />
      </div>
      <div className="mt-4">
        <RecommendationsPanel user={user} profile={profile} />
      </div>
      <div className="mt-4">
        <SecondaryCards portfolio={portfolio} />
      </div>
      <div className="mt-6">
        <GrowthChart profile={profile} portfolio={portfolio} />
      </div>
      <div className="mt-6">
        <CategoryBlocks portfolio={portfolio} />
      </div>
      <div className="mt-6">
        <NextStepsSection profile={profile} />
      </div>
      <div className="mt-6">
        <SyncStatus />
      </div>
      <FloatingAIButton />
    </>
  );
}