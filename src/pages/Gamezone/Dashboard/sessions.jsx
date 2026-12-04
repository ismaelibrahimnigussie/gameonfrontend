import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock3, Loader2, LogOut, UserRound, X } from 'lucide-react';
import { SessionBoard } from './sessions/SessionBoard';
import { RoundResultDialog } from './sessions/RoundResultDialog';
import { SessionDetail } from './sessions/SessionDetail';
import { PrepaidRoundPrompt } from './sessions/PrepaidRoundPrompt';
import { ConfirmDialog, ToastStack } from './sessions/sessionUi';
import {
  getPrepaidRoundCount,
  getPlayerRemainingTime,
  getRemainingTime,
  getSessionRounds,
  getSessionPlayers,
  sessionKey,
} from './sessions/sessionModel';

const ROUND_ADVANCE_MODE_STORAGE_KEY = 'gamezone-session-round-advance-modes';

const readRoundAdvanceModes = () => {
  try {
    return JSON.parse(window.localStorage.getItem(ROUND_ADVANCE_MODE_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

export default function Sessions({
  sessions = [],
  focusSessionId = null,
  onClearSessionFocus,
  onAddSession,
  onStartSession,
  onPauseSession,
  onResumeSession,
  onContinueSession,
  onAddExtraTime,
  onEndSession,
  onPayUnpaidSession,
  onCancelSession,
  onDeleteSession,
  onBulkDeleteSessions,
  onTransferPlayer,
  onViewPlayerProfile,
  onAddPlayerToSession,
  onLeaveFlexiblePlayer,
  transferReminder = null,
  isRefreshing,
  canManageSessions = true,
  canRecordPayments = false,
  gamerMode = false,
  requestEndMode = gamerMode,
  sessionLockMessage = '',
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [now, setNow] = useState(0);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [detailTab, setDetailTab] = useState('overview');
  const [expandedPlayersSessionId, setExpandedPlayersSessionId] = useState(null);
  const [expandedRoundNumber, setExpandedRoundNumber] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [roundResultSession, setRoundResultSession] = useState(null);
  const [roundResultDraft, setRoundResultDraft] = useState([]);
  const [advanceAfterPlayerLeave, setAdvanceAfterPlayerLeave] = useState(false);
  const [roundResultBusy, setRoundResultBusy] = useState(false);
  const [prepaidRoundPrompt, setPrepaidRoundPrompt] = useState(null);
  const [prepaidRoundPromptBusy, setPrepaidRoundPromptBusy] = useState(false);
  const [expiredPlayerPrompt, setExpiredPlayerPrompt] = useState(null);
  const [leavingExpiredPlayer, setLeavingExpiredPlayer] = useState(false);
  const [dismissedPlayerPrompts, setDismissedPlayerPrompts] = useState(() => new Set());
  const [roundAdvanceModes, setRoundAdvanceModes] = useState(readRoundAdvanceModes);
  const flexiblePromptContext = useRef(null);
  const expiredRoundActions = useRef(new Set());

  useEffect(() => {
    flexiblePromptContext.current = {
      sessions,
      canManageSessions,
      onLeaveFlexiblePlayer,
      confirmState,
      roundResultSession,
      expiredPlayerPrompt,
      dismissedPlayerPrompts,
    };
  }, [
    sessions,
    canManageSessions,
    onLeaveFlexiblePlayer,
    confirmState,
    roundResultSession,
    expiredPlayerPrompt,
    dismissedPlayerPrompts,
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      const tickNow = Date.now();
      setNow(tickNow);
      const context = flexiblePromptContext.current;
      if (
        !context?.canManageSessions
        || !context.onLeaveFlexiblePlayer
        || context.confirmState
        || context.roundResultSession
      ) return;

      if (context.expiredPlayerPrompt) {
        const currentSession = context.sessions.find((session) => (
          String(sessionKey(session)) === context.expiredPlayerPrompt.sessionId
        ));
        const currentPlayer = currentSession
          ? getSessionPlayers(currentSession).find((player) => (
            String(player.player_id) === context.expiredPlayerPrompt.playerId && !player.left_at
          ))
          : null;
        const promptStillValid = currentSession
          && ['playing', 'paused'].includes(String(currentSession.status || '').toLowerCase())
          && currentPlayer
          && getPlayerRemainingTime(currentSession, currentPlayer, tickNow) === 0;
        if (promptStillValid) return;
        setExpiredPlayerPrompt(null);
        return;
      }

      for (const session of context.sessions) {
        if (
          String(session.mode || '').toLowerCase() !== 'flexible'
          || !['playing', 'paused'].includes(String(session.status || '').toLowerCase())
        ) continue;

        for (const player of getSessionPlayers(session)) {
          if (!player.player_id || player.left_at) continue;
          if (getPlayerRemainingTime(session, player, tickNow) !== 0) continue;

          const key = `${sessionKey(session)}:${player.player_id}:${player.joined_at || ''}`;
          if (context.dismissedPlayerPrompts.has(key)) continue;
          setExpiredPlayerPrompt({
            key,
            sessionId: String(sessionKey(session)),
            playerId: String(player.player_id),
            player,
            session,
          });
          return;
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ROUND_ADVANCE_MODE_STORAGE_KEY, JSON.stringify(roundAdvanceModes));
    } catch {
      return;
    }
  }, [roundAdvanceModes]);

  useEffect(() => {
    for (const session of sessions) {
      if (String(session.status || '').toLowerCase() !== 'playing' || getRemainingTime(session, now) > 0) continue;
      const id = String(sessionKey(session));

      if (roundAdvanceModes[id] !== 'auto') {
        if (id === String(activeSessionId)) onPauseSession?.(id);
        continue;
      }

      if (!onPauseSession || !onContinueSession) continue;
      const rounds = getSessionRounds(session);
      const currentRound = rounds[rounds.length - 1]?.round_number || rounds.length || 1;
      const actionKey = `${id}:${currentRound}`;
      if (expiredRoundActions.current.has(actionKey)) continue;
      expiredRoundActions.current.add(actionKey);
      const prepaidRoundCount = getPrepaidRoundCount(session);
      const shouldPrompt = prepaidRoundCount > 0 && currentRound >= prepaidRoundCount;

      const handleExpiredRound = async () => {
        try {
          const paused = await onPauseSession(id);
          if (!paused) return;
          if (shouldPrompt) {
            setPrepaidRoundPrompt({ session, sessionId: id, currentRound, prepaidRoundCount });
            return;
          }
          await onContinueSession(id);
          pushToast(`Round ended and the next round started automatically for session #${id}`);
        } catch (error) {
          pushToast(error?.message || `Automatic round handling failed for session #${id}`, 'error');
        }
      };
      handleExpiredRound();
    }
  }, [activeSessionId, sessions, onPauseSession, onContinueSession, now, roundAdvanceModes]);

  const openSession = (id) => {
    setActiveSessionId(id == null ? null : String(id));
    setExpandedPlayersSessionId(null);
    setExpandedRoundNumber(null);
    setDetailTab('overview');
  };

  const focusId = focusSessionId ? String(focusSessionId) : '';
  if (
    focusId
    && focusId !== String(activeSessionId || '')
    && sessions.some((item) => String(sessionKey(item)) === focusId)
  ) {
    openSession(focusId);
  }

  useEffect(() => {
    if (!focusId || !sessions.some((item) => String(sessionKey(item)) === focusId)) return;
    onClearSessionFocus?.();
  }, [focusId, sessions, onClearSessionFocus]);

  const activeSession = useMemo(() => {
    if (!activeSessionId) return null;
    return sessions.find((item) => String(sessionKey(item)) === String(activeSessionId)) || null;
  }, [sessions, activeSessionId]);

  const dismissExpiredPlayerPrompt = () => {
    if (!expiredPlayerPrompt) return;
    setDismissedPlayerPrompts((previous) => new Set(previous).add(expiredPlayerPrompt.key));
    setExpiredPlayerPrompt(null);
  };

  const leaveExpiredPlayer = async (continueRound = false) => {
    if (!expiredPlayerPrompt || leavingExpiredPlayer) return;
    setLeavingExpiredPlayer(true);
    try {
      const didLeave = await onLeaveFlexiblePlayer?.(expiredPlayerPrompt.session, expiredPlayerPrompt.player);
      if (didLeave) {
        setDismissedPlayerPrompts((previous) => new Set(previous).add(expiredPlayerPrompt.key));
        setExpiredPlayerPrompt(null);
        if (continueRound) {
          openRoundResultForm(expiredPlayerPrompt.session, {
            advanceEarly: true,
            excludePlayerId: expiredPlayerPrompt.playerId,
          });
        }
      }
    } catch (error) {
      pushToast(error?.message || 'Could not mark the player as left. Please try again.', 'error');
    } finally {
      setLeavingExpiredPlayer(false);
    }
  };

  const pushToast = (message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 3000);
  };

  const isPending = (id, actionKey) => pendingAction === `${id}:${actionKey}`;
  const endSession = (id, options = {}) => onEndSession?.(id, { skipPayment: requestEndMode, ...options });

  const runTask = async (key, task, successMessage) => {
    setPendingAction(key);
    try {
      await task();
      if (successMessage) pushToast(successMessage, 'success');
    } catch (err) {
      pushToast(err?.message || 'That action failed. Please try again.', 'error');
    } finally {
      setPendingAction((prev) => (prev === key ? null : prev));
    }
  };

  const runAction = (fn, id, actionKey, successMessage) => {
    if (!fn) return undefined;
    return runTask(`${id}:${actionKey}`, () => fn(id), successMessage);
  };

  const askConfirm = (next) => setConfirmState(next);
  const handleConfirm = async () => {
    if (!confirmState?.onConfirm) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const openRoundResultForm = (session, { advanceEarly = false, excludePlayerId = null } = {}) => {
    setRoundResultSession(session);
    setAdvanceAfterPlayerLeave(advanceEarly);
    setRoundResultDraft(getSessionPlayers(session)
      .filter((player) => String(player.player_id) !== String(excludePlayerId))
      .map((player) => ({
        session_player_id: player.session_player_id,
        player_id: player.player_id,
        nickname: player.nickname || player.username || `Player ${player.player_id || ''}`,
        result: '',
        score: '',
        prize_amount: '',
        result_note: '',
      })));
  };

  const submitRoundResults = async (skipResults = false) => {
    if (!roundResultSession || !onContinueSession) return;
    const id = sessionKey(roundResultSession);
    const results = skipResults
      ? []
      : roundResultDraft
        .filter((entry) => entry.result)
        .map(({ session_player_id, result, score, prize_amount, result_note }) => ({
          session_player_id, result, score, prize_amount, result_note,
        }));
    setRoundResultBusy(true);
    try {
      await onContinueSession(id, results, {
        allowEarlyFlexibleAdvance: advanceAfterPlayerLeave,
      });
      setRoundResultSession(null);
      setRoundResultDraft([]);
      setAdvanceAfterPlayerLeave(false);
      pushToast(skipResults ? 'New round started without results' : 'Results saved and new round started');
    } catch (error) {
      pushToast(error?.message || 'Unable to start the new round', 'error');
    } finally {
      setRoundResultBusy(false);
    }
  };

  const choosePrepaidRoundAction = async (choice) => {
    if (!prepaidRoundPrompt || prepaidRoundPromptBusy) return;
    if (choice === 'stop') {
      setPrepaidRoundPrompt(null);
      pushToast('Session stopped at the end of its prepaid rounds');
      return;
    }

    setPrepaidRoundPromptBusy(true);
    try {
      if (choice === 'continue') {
        await onContinueSession(prepaidRoundPrompt.sessionId);
        setPrepaidRoundPrompt(null);
        pushToast('Next round started');
      } else if (choice === 'end') {
        const ended = await endSession(prepaidRoundPrompt.sessionId, { prepaid: true });
        if (ended === false) return;
        setPrepaidRoundPrompt(null);
      }
    } catch (error) {
      pushToast(error?.message || 'Unable to update the prepaid session', 'error');
    } finally {
      setPrepaidRoundPromptBusy(false);
    }
  };

  const requestBulkDelete = () => {
    if (!selectedIds.length) return;
    askConfirm({
      title: `Delete ${selectedIds.length} session${selectedIds.length === 1 ? '' : 's'}?`,
      message: 'This removes the selected sessions and their history for good. This can\'t be undone.',
      confirmLabel: 'Delete',
      onConfirm: async () => {
        await onBulkDeleteSessions?.(selectedIds);
        pushToast(`${selectedIds.length} session${selectedIds.length === 1 ? '' : 's'} deleted`);
        setSelectedIds([]);
      },
    });
  };

  const requestDeleteSession = (id, label) => {
    askConfirm({
      title: 'Delete this session?',
      message: `#${id}${label ? ` · ${label}` : ''} and its round history will be permanently removed.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        await onDeleteSession?.(id);
        pushToast('Session deleted');
        if (String(activeSessionId) === String(id)) setActiveSessionId(null);
      },
    });
  };

  const requestCancelSession = (id, label) => {
    askConfirm({
      title: 'Cancel this session?',
      message: `#${id}${label ? ` · ${label}` : ''} will be marked cancelled. Players and the timer will stop.`,
      confirmLabel: 'Cancel session',
      onConfirm: () => runAction(onCancelSession, id, 'cancel', 'Session cancelled'),
    });
  };

  const overlays = (
    <>
      {expiredPlayerPrompt && !confirmState && !roundResultSession && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flexible-player-expired-title"
        >
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#111114] shadow-2xl shadow-black/50">
            <div className="h-1 bg-gradient-to-r from-amber-300 via-rose-300 to-violet-300" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/15 bg-amber-300/[0.08] text-amber-200">
                  <Clock3 size={19} />
                </div>
                <button
                  type="button"
                  onClick={dismissExpiredPlayerPrompt}
                  disabled={leavingExpiredPlayer}
                  aria-label="Remind me later"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200/80">Flexible session · time is up</p>
              <h2 id="flexible-player-expired-title" className="mt-1 text-lg font-semibold tracking-tight text-white">
                {expiredPlayerPrompt.player.nickname
                  || expiredPlayerPrompt.player.username
                  || `Player ${expiredPlayerPrompt.player.player_id}`}
                {' '}has finished their time
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Their time in <span className="font-medium text-slate-200">{expiredPlayerPrompt.session.game_name || 'this game'}</span> has ended. Mark them as left, or end this round for the remaining players and continue together.
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
                <UserRound size={14} className="text-violet-300" />
                <span className="min-w-0 flex-1 truncate text-xs text-slate-300">
                  {expiredPlayerPrompt.session.station_name || 'Station'}
                </span>
                <span className="rounded-full bg-rose-400/[0.08] px-2 py-0.5 text-[10px] font-medium text-rose-300">Time expired</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={dismissExpiredPlayerPrompt}
                  disabled={leavingExpiredPlayer}
                  className="rounded-xl border border-white/[0.09] bg-white/[0.035] px-3 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50"
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={leaveExpiredPlayer}
                  disabled={leavingExpiredPlayer}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-300 px-3 py-2.5 text-xs font-semibold text-[#17120a] transition hover:bg-amber-200 disabled:cursor-wait disabled:opacity-70"
                >
                  {leavingExpiredPlayer ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
                  Mark player left
                </button>
                {getSessionPlayers(expiredPlayerPrompt.session).some((player) => (
                  !player.left_at && String(player.player_id) !== expiredPlayerPrompt.playerId
                )) && (
                  <button
                    type="button"
                    onClick={() => leaveExpiredPlayer(true)}
                    disabled={leavingExpiredPlayer}
                    className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-400 px-3 py-2.5 text-xs font-semibold text-[#100d18] transition hover:bg-violet-300 disabled:cursor-wait disabled:opacity-70"
                  >
                    {leavingExpiredPlayer ? <Loader2 size={14} className="animate-spin" /> : null}
                    Leave &amp; continue next round
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <RoundResultDialog
        session={roundResultSession}
        draft={roundResultDraft}
        busy={roundResultBusy}
        earlyFlexibleAdvance={advanceAfterPlayerLeave}
        onChange={setRoundResultDraft}
        onClose={() => {
          setRoundResultSession(null);
          setAdvanceAfterPlayerLeave(false);
        }}
        onSubmit={submitRoundResults}
      />
      <PrepaidRoundPrompt
        prompt={!confirmState && !roundResultSession ? prepaidRoundPrompt : null}
        busy={prepaidRoundPromptBusy}
        onChoose={choosePrepaidRoundAction}
      />
      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        busy={confirmBusy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
      <ToastStack toasts={toasts} />
    </>
  );

  if (activeSession) {
    return (
      <>
        <SessionDetail
          session={activeSession}
          now={now}
          detailTab={detailTab}
          setDetailTab={setDetailTab}
          playersExpanded={String(expandedPlayersSessionId || '') === String(sessionKey(activeSession))}
          setPlayersExpanded={setExpandedPlayersSessionId}
          expandedRoundNumber={expandedRoundNumber}
          setExpandedRoundNumber={setExpandedRoundNumber}
          canManageSessions={canManageSessions}
          canRecordPayments={canRecordPayments}
          gamerMode={gamerMode}
          requestEndMode={requestEndMode}
          transferReminder={transferReminder}
          isPending={isPending}
          runAction={runAction}
          runTask={runTask}
          openRoundResultForm={openRoundResultForm}
          requestCancelSession={requestCancelSession}
          roundAdvanceMode={roundAdvanceModes[String(activeSessionId)] || 'manual'}
          onRoundAdvanceModeChange={(mode) => setRoundAdvanceModes((previous) => ({
            ...previous,
            [String(activeSessionId)]: mode,
          }))}
          onViewPlayerProfile={onViewPlayerProfile}
          onLeaveFlexiblePlayer={onLeaveFlexiblePlayer}
          onTransferPlayer={onTransferPlayer}
          onAddPlayerToSession={onAddPlayerToSession}
          onStartSession={onStartSession}
          onPauseSession={onPauseSession}
          onResumeSession={onResumeSession}
          onEndSession={endSession}
          onPayUnpaidSession={onPayUnpaidSession}
          onAddExtraTime={onAddExtraTime}
          onBack={() => openSession(null)}
        />
        {overlays}
      </>
    );
  }

  return (
    <SessionBoard
      sessions={sessions} now={now}
      activeTab={activeTab} setActiveTab={setActiveTab}
      searchQuery={searchQuery} setSearchQuery={setSearchQuery}
      dayFilter={dayFilter} setDayFilter={setDayFilter}
      sortBy={sortBy} setSortBy={setSortBy}
      filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen}
      selectedIds={selectedIds} setSelectedIds={setSelectedIds}
      canManageSessions={canManageSessions} sessionLockMessage={sessionLockMessage}
      gamerMode={gamerMode}
      requestEndMode={requestEndMode}
      isRefreshing={isRefreshing} onAddSession={onAddSession}
      onViewPlayerProfile={onViewPlayerProfile} isPending={isPending} runAction={runAction}
      openSession={openSession} requestBulkDelete={requestBulkDelete}
      requestCancelSession={requestCancelSession} requestDeleteSession={requestDeleteSession}
      onStartSession={onStartSession} onPauseSession={onPauseSession} onResumeSession={onResumeSession}
      onContinueSession={onContinueSession} onAddExtraTime={onAddExtraTime} onEndSession={endSession}
    >
      {overlays}
    </SessionBoard>
  );
}
