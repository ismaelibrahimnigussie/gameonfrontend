import { useState } from "react";
import {
  AlertTriangle,
  Coins,
  RefreshCw,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import FullscreenRefreshOverlay from "./components/FullscreenRefreshOverlay";
import DashboardModals from "./Dashboard/modals/DashboardModals";
import LoungeTabs from "./Dashboard/LoungeTabs";
import { useLoungeDashboard } from "./Dashboard/hooks/useLoungeDashboard";

const PAGE_TITLES = {
  overview: "Overview",
  games: "Games",
  stations: "Stations",
  sessions: "Sessions",
  profile: "Profile",
  roles: "Access & roles",
  settings: "Settings",
};

export default function GameZoneDashboard() {
  const d = useLoungeDashboard();
  const [refreshVersion, setRefreshVersion] = useState(0);
  const {
    isZoneAuthenticated,
    isZoneLoading,
    activeTab,
    setActiveTab,
    zoneInfo,
    creditBalance,
    isLoading,
    isRefreshing,
    loadError,
    toast,
    initialLoadDoneRef,
    targetProfile,
    isVerified,
    loadData,
    handleLogout,
  } = d;
  const currentRole = String(zoneInfo?.role || targetProfile?.role || '').toLowerCase();
  const canManageRoles = ['owner', 'manager', 'game_zone'].includes(currentRole);
  const gamerMode = currentRole === 'gamer';
  const staffMode = currentRole === 'staff';
  const dashboardTab = gamerMode && !['stations', 'sessions', 'profile'].includes(activeTab)
    ? 'stations'
    : staffMode && !['stations', 'sessions', 'profile'].includes(activeTab)
      ? 'stations'
      : activeTab;

  if (isZoneLoading || (isZoneAuthenticated && isLoading)) {
    return (
      <div className="min-h-screen bg-[#0b0b0d]">
        <FullscreenRefreshOverlay
          label="Loading lounge dashboard"
          sublabel="Pulling your latest stations, sessions, and balance..."
        />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] flex items-center justify-center p-4">
        <div className="text-center max-w-sm w-full bg-[#141416] border border-white/[0.08] rounded-2xl p-6 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3">
            <AlertTriangle size={24} className="text-amber-400" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            Connection Error
          </h3>
          <p className="text-xs text-slate-400 mb-5">{loadError}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => {
                initialLoadDoneRef.current = false;
                loadData();
              }}
              className="flex-1 py-2.5 bg-violet-400/10 border border-violet-300/20 rounded-xl text-violet-200 text-xs font-semibold active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={14} /> Retry
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 py-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold active:scale-95 transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gamezone-dashboard min-h-screen bg-[#0b0b0d] text-white flex flex-col lg:flex-row antialiased">
      {isRefreshing && (
        <FullscreenRefreshOverlay
          label="Refreshing dashboard"
          sublabel="Syncing the latest lounge data across every section..."
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 left-4 sm:left-auto sm:w-80 z-50 p-3.5 rounded-xl border backdrop-blur-xl shadow-2xl animate-fadeIn ${
            toast.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
              : toast.type === "warning"
                ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                : "bg-rose-500/15 border-rose-500/30 text-rose-300"
          }`}
        >
          <p className="text-xs font-medium text-center sm:text-left">
            {toast.message}
          </p>
        </div>
      )}

      {/* Navigation Sidebar / Bottom Bar */}
      <Sidebar
        activeTab={dashboardTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        zoneInfo={zoneInfo}
        targetProfile={targetProfile}
        isVerified={isVerified}
        canManageRoles={canManageRoles}
        gamerMode={gamerMode}
        staffMode={staffMode}
      />

      {/* Main Container Area */}
      <main className="flex-1 min-h-screen w-full overflow-x-hidden flex flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0d0d0f]/90 px-4 py-3 backdrop-blur-xl sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-500">{zoneInfo?.zone_name || targetProfile?.zone_name || "GameZone"}</p>
              <div className="mt-0.5 flex items-center gap-2">
                <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
                  {PAGE_TITLES[dashboardTab] || "GameZone"}
                </h1>
                <span className={`hidden items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-medium sm:inline-flex ${
                  isVerified
                    ? "border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300"
                    : "border-amber-400/15 bg-amber-400/[0.06] text-amber-200"
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isVerified ? "bg-emerald-400" : "bg-amber-400"}`} />
                  {isVerified ? "Verified" : "Pending"}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {!gamerMode && !staffMode && (
                <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2 sm:flex">
                  <Coins size={14} className="text-violet-300" />
                  <span className="text-[10px] text-slate-500">Credits</span>
                  <span className="text-xs font-semibold tabular-nums text-slate-100">{Number(creditBalance || 0).toLocaleString()} Br</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setRefreshVersion((version) => version + 1);
                  initialLoadDoneRef.current = false;
                  loadData(true);
                }}
                disabled={isRefreshing}
                aria-label="Refresh dashboard"
                title="Refresh dashboard"
                className="rounded-xl border border-white/[0.08] bg-[#151518] p-2.5 text-slate-400 transition hover:border-violet-300/25 hover:bg-violet-400/[0.07] hover:text-violet-200 disabled:cursor-wait disabled:opacity-50"
              >
                <RefreshCw size={15} className={isRefreshing ? "animate-spin text-violet-300" : ""} />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                aria-label="Open profile"
                title="Open profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-300/20 bg-violet-400/[0.09] text-[10px] font-bold text-violet-100 transition hover:scale-105 hover:border-violet-200/40 hover:bg-violet-400/[0.16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/60"
              >
                {(zoneInfo?.name || targetProfile?.name || "G").slice(0, 1).toUpperCase()}
              </button>
            </div>
          </div>
        </header>

        {isRefreshing && (
          <div className="h-1 w-full overflow-hidden bg-white/5">
            <div className="h-full w-1/3 animate-pulse bg-gradient-to-r from-violet-500 via-violet-300 to-violet-500" />
          </div>
        )}

        <LoungeTabs d={{ ...d, activeTab: dashboardTab, gamerMode, refreshVersion }} />
      </main>

      <DashboardModals d={d} />
    </div>
  );
}
