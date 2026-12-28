import React from "react";
import type { components } from "../api/schema";
import type { OverviewNavigate } from "../lib/overview";
import { EmptyState } from "../components/common/EmptyState";
import { OverviewAllocation } from "../components/overview/OverviewAllocation";
import { OverviewAllocationTable } from "../components/overview/OverviewAllocationTable";
import { OverviewFreshness } from "../components/overview/OverviewFreshness";
import { OverviewHero } from "../components/overview/OverviewHero";
import { OverviewMarginNotes } from "../components/overview/OverviewMarginNotes";
import { OverviewMovers } from "../components/overview/OverviewMovers";
import { OverviewOnboarding } from "../components/overview/OverviewOnboarding";
import { OverviewPerformanceChart } from "../components/overview/OverviewPerformanceChart";
import { OverviewPluginCards, type PluginsRefresh } from "../components/overview/OverviewPluginCards";
import { OverviewRecentActivity } from "../components/overview/OverviewRecentActivity";
import { OverviewTopHoldings } from "../components/overview/OverviewTopHoldings";
import { UpdateNotice } from "../components/overview/UpdateNotice";
import { Button } from "../components/ui";
import { ArrowUpRight, Plus, Upload } from "../components/ui/icons";

type OverviewResponse = components["schemas"]["OverviewResponse"];

const TRADEBOOK = "Import your broker's tradebook or a demat CAS from NSDL or CDSL.";
const EMPTY_BUCKET_STEPS: Record<string, string> = {
  mutual_funds: "Import a detailed mutual fund CAS from CAMS, KFintech or MFCentral.",
  stocks: TRADEBOOK,
  etfs: TRADEBOOK,
  nps: "In Holdings, choose Add or manage NPS. Add your account if needed, then select Contribution. You can also import a Chavanni CSV.",
  fixed_gold: "Add a fixed deposit, EPF, PPF or sovereign gold bond manually, or import a Chavanni CSV.",
};

export interface OverviewPageProps {
  data: OverviewResponse;
  emptyBucket?: string;
  privacy: boolean;
  themeKey: string;
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
  onNavigate: OverviewNavigate;
  onOpenManual: () => void;
  sampleMode?: boolean;
  pluginsRefresh?: PluginsRefresh;
  launchMode?: "start" | "web";
  onOpenBackups?: () => void;
  onEnterSample: () => Promise<void> | void;
  onDismissNote: (noteKey: string, action: "dismiss" | "snooze") => void;
  onSyncAll: () => void;
  syncing: boolean;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  data,
  emptyBucket,
  privacy,
  themeKey,
  selectedPeriod,
  onSelectPeriod,
  onNavigate,
  onOpenManual,
  sampleMode = false,
  pluginsRefresh = null,
  launchMode = "web",
  onOpenBackups,
  onEnterSample,
  onDismissNote,
  onSyncAll,
  syncing,
}) => {
  if (data.holdings_count === 0 && data.recent_events.length === 0) {
    const steps = emptyBucket && EMPTY_BUCKET_STEPS[emptyBucket];
    return (
      <div className="space-y-5">
        {steps ? (
          <EmptyState
            title={`No holdings in ${data.scope_label}`}
            action={
              <>
                <Button
                  variant="primary"
                  icon={<Upload />}
                  onClick={() => onNavigate("inbox", { inboxTab: "upload" })}
                >
                  {emptyBucket === "nps" || emptyBucket === "fixed_gold" ? "Import CSV" : "Import statements"}
                </Button>
                {emptyBucket === "nps" ? (
                  <Button iconEnd={<ArrowUpRight />} onClick={() => onNavigate("holdings")}>
                    Open NPS in Holdings
                  </Button>
                ) : (
                  <Button icon={<Plus />} onClick={onOpenManual}>
                    Add a holding manually
                  </Button>
                )}
              </>
            }
          >
            {steps}
          </EmptyState>
        ) : (
          <OverviewOnboarding
            data={data}
            launchMode={launchMode}
            onOpenBackups={onOpenBackups}
            onNavigate={onNavigate}
            onOpenManual={onOpenManual}
            onEnterSample={onEnterSample}
          />
        )}
        <OverviewPluginCards
          cards={data.plugin_cards ?? []}
          refresh={pluginsRefresh}
          privacy={privacy}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <UpdateNotice />
      <OverviewHero
        data={data}
        privacy={privacy}
        syncing={syncing}
        sampleMode={sampleMode}
        onNavigate={onNavigate}
        onSyncAll={onSyncAll}
      />
      <OverviewFreshness data={data} onNavigate={onNavigate} />
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_264px] gap-7 items-start">
        <div className="space-y-5 min-w-0">
          <OverviewPerformanceChart
            series={data.twr_series}
            benchmarkLabel={data.benchmark_label}
            selectedPeriod={selectedPeriod}
            onSelectPeriod={onSelectPeriod}
            themeKey={themeKey}
            privacy={privacy}
          />
          <OverviewAllocation
            data={data}
            privacy={privacy}
            themeKey={themeKey}
            syncing={syncing}
            sampleMode={sampleMode}
            onSyncAll={onSyncAll}
          />
          <OverviewPluginCards
            cards={data.plugin_cards ?? []}
            refresh={pluginsRefresh}
            privacy={privacy}
            onNavigate={onNavigate}
          />
          <OverviewTopHoldings data={data} privacy={privacy} themeKey={themeKey} onNavigate={onNavigate} />
          <OverviewMovers data={data} privacy={privacy} onNavigate={onNavigate} />
          <OverviewAllocationTable data={data} privacy={privacy} />
          <OverviewRecentActivity data={data} privacy={privacy} onNavigate={onNavigate} />
        </div>
        <OverviewMarginNotes
          data={data}
          privacy={privacy}
          onDismissNote={onDismissNote}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
};
