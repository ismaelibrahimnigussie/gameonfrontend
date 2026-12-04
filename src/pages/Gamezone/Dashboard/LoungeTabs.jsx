import OverviewPage from "./Overview";
import GamesPage from "./Games";
import SessionsPage from "./sessions";
import StationsPage from "./Stations";
import ProfilePage from "./Profile";
import RolesPage from "./roles";
import SettingsPage from "./settings";

export default function LoungeTabs({ d }) {
  const {
    activeTab,
    setActiveTab,
    refreshVersion = 0,
    gamerMode = false,
    staffMode = false,
    zoneInfo,
    games,
    stations,
    gameDetails,
    sessions,
    creditBalance,
    isRefreshing,
    loadData,
    setNewStation,
    focusSessionId,
    setFocusSessionId,
    transferReminder,
    targetProfile,
    isVerified,
    canManage,
    canEditStations,
    canManageProfile,
    canCreateRandomSession,
    sessionLockMessage,
    activeStations,
    occupiedStations,
    availabilityRate,
    showToast,
    handleSaveProfile,
    openModal,
    handleDeleteGame,
    handleDeleteStation,
    handleStartSession,
    handlePauseSession,
    handleResumeSession,
    handleContinueSession,
    handleAddExtraTime,
    handleTransferPlayer,
    handleViewPlayerProfile,
    handleAddPlayerToSession,
    handleLeaveFlexiblePlayer,
    handleEndSession,
    handlePayUnpaidSession,
    handleCancelSession,
    handleDeleteSession,
    handleBulkDeleteSessions,
    handleStartRandomSessionFromStation,
    handleInviteFromStation,
  } = d;

  return (
    <>
        {!isVerified && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Your zone is pending verification. You can browse the dashboard, but
            create and session actions are disabled until verification is
            complete.
          </div>
        )}

        {isVerified && canManage && Number(creditBalance || 0) <= 0 && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            Your zone is verified, but session actions are paused until credits
            are added.
          </div>
        )}

        {/* Content View */}
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 flex-1">
          {activeTab === "overview" && (
            <OverviewPage
              zoneInfo={zoneInfo}
              targetProfile={targetProfile}
              games={games}
              stations={stations}
              creditBalance={creditBalance}
              activeStations={activeStations}
              occupiedStations={occupiedStations}
              availabilityRate={availabilityRate}
              onAddGame={() => openModal("game")}
              onAddStation={() => {
                if (!canManage)
                  return showToast("Verify lounge first", "warning");
                if (!games.length)
                  return showToast("Create a game first", "warning");
                openModal("station");
              }}
              onShowGames={() => setActiveTab("games")}
              onShowStations={() => setActiveTab("stations")}
              isVerified={isVerified}
              canManage={canManage}
            />
          )}

          {activeTab === "games" && (
            <GamesPage
              games={games}
              stations={stations}
              onAddGame={() => openModal("game")}
              onEditGame={(game) => openModal("game", game)}
              onDeleteGame={handleDeleteGame}
              isLocked={!canManage}
            />
          )}

          {activeTab === "sessions" && (
            <SessionsPage
              sessions={sessions}
              focusSessionId={focusSessionId}
              onClearSessionFocus={() => setFocusSessionId(null)}
              onAddSession={() => openModal("session")}
              onStartSession={handleStartSession}
              onPauseSession={handlePauseSession}
              onResumeSession={handleResumeSession}
              onContinueSession={handleContinueSession}
              onAddExtraTime={handleAddExtraTime}
              onEndSession={handleEndSession}
              onPayUnpaidSession={handlePayUnpaidSession}
              onCancelSession={handleCancelSession}
              onDeleteSession={handleDeleteSession}
              onBulkDeleteSessions={handleBulkDeleteSessions}
              onTransferPlayer={handleTransferPlayer}
              onViewPlayerProfile={handleViewPlayerProfile}
              onAddPlayerToSession={handleAddPlayerToSession}
              onLeaveFlexiblePlayer={handleLeaveFlexiblePlayer}
              transferReminder={transferReminder}
              canManageSessions={isVerified}
              canRecordPayments={canManage && !gamerMode && ['owner', 'manager'].includes(String(zoneInfo?.role || targetProfile?.role || '').toLowerCase())}
              gamerMode={gamerMode}
              requestEndMode={gamerMode || staffMode}
              sessionLockMessage={sessionLockMessage}
              isRefreshing={isRefreshing}
            />
          )}

          {activeTab === "stations" && (
            <StationsPage
              stations={stations}
              games={games}
              gameDetails={gameDetails}
              sessions={sessions}
              isVerified={isVerified}
              canManageSessions={isVerified && !gamerMode}
              canAssignRandomSession={canCreateRandomSession}
              gamerMode={gamerMode}
              onStartRandomSession={handleStartRandomSessionFromStation}
              onInviteStation={handleInviteFromStation}
              onManageRule={(station) => openModal("detail", station)}
              onEditStation={(station) => {
                if (!canEditStations)
                  return showToast("Verify lounge first", "warning");
                setNewStation({
                  game_id: String(station.gameId ?? station.game_id ?? ""),
                  station_name: station.station_name || "",
                  status: station.status || "Available",
                });
                openModal("station", station);
              }}
              onDeleteStation={handleDeleteStation}
              onManageMaterials={(station) => openModal('materials', station)}
              onAddStation={() => {
                if (!canEditStations)
                  return showToast("Verify lounge first", "warning");
                if (!games.length)
                  return showToast("Create a game first", "warning");
                setNewStation({
                  game_id: "",
                  station_name: "",
                  status: "Available",
                });
                openModal("station");
              }}
              onRefresh={() => loadData(true)}
            />
          )}

          {activeTab === "profile" && (
            <ProfilePage
              zoneInfo={zoneInfo}
              targetProfile={targetProfile}
              isVerified={isVerified}
              creditBalance={creditBalance}
              canEditProfile={canManageProfile}
              onSaveProfile={handleSaveProfile}
            />
          )}

          {activeTab === "roles" && ['owner', 'game_zone', 'manager'].includes(String(zoneInfo?.role || targetProfile?.role || '').toLowerCase()) && (
            <RolesPage role={zoneInfo?.role || targetProfile?.role || "owner"} refreshVersion={refreshVersion} />
          )}

          {activeTab === "settings" && ['owner', 'game_zone', 'manager'].includes(String(zoneInfo?.role || targetProfile?.role || '').toLowerCase()) && (
            <SettingsPage />
          )}

          <footer className="mt-12 text-center text-[10px] text-slate-600 font-mono border-t border-white/5 pt-6">
            GAMEON LOUNGE CONTROLLER • 2027
          </footer>
        </div>
    </>
  );
}
