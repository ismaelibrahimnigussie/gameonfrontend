import { useState } from 'react';
import {
  ArrowRightLeft,
  Ban,
  ChevronDown,
  Clock,
  Edit2,
  FileText,
  LogOut,
  MoreVertical,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  SquareStop,
  Trash2,
  User,
  UserRound,
} from 'lucide-react';
import {
  formatDateTime,
  formatDuration,
  formatEventType,
  formatRoundStatus,
  getPlayerRemainingTime,
} from './sessionModel';
import { unpaidPlayerRounds as getUnpaidPlayerRoundEntries } from '../hooks/sessionRules';
import { ActionButton } from './sessionUi';

// Helper to calculate round elapsed time
const getDuration = (start, end) => {
  if (!start) return null;
  const sec = Math.max(0, Math.floor(((end ? new Date(end) : new Date()) - new Date(start)) / 1000));
  return formatDuration(sec);
};

// --- PLAYER CHIPS COMPONENT ---
export function PlayerChips({
  session, players, playerNames, id, status, now, canTransferPlayers, canAddPlayer, canManageSessions,
  onViewPlayerProfile, onLeaveFlexiblePlayer, onTransferPlayer, onAddPlayerToSession,
}) {
  const [menuKey, setMenuKey] = useState(null);
  const shown = players.length > 0 ? players : playerNames.map((name) => ({ nickname: name }));

  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
      <div className="flex flex-wrap items-center gap-2">
        {shown.map((player, index) => {
          const label = player?.nickname || player?.username || `Player ${player?.player_id || index + 1}`;
          const remaining = getPlayerRemainingTime(session, player, now);
          const key = player?.player_id ?? `${id}-${index}`;
          const canView = player?.player_id && typeof onViewPlayerProfile === 'function';
          const canLeave = String(session.mode || '').toLowerCase() === 'flexible' && player?.player_id && remaining === 0 && ['playing', 'paused'].includes(status);
          const actionable = (canTransferPlayers || canLeave) && player?.player_id;

          if (!actionable) {
            return canView ? (
              <button key={key} type="button" onClick={() => onViewPlayerProfile({ ...player, payment_session: session }, players)} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white hover:border-cyan-400/30 hover:bg-cyan-400/10 transition">
                <UserRound size={12} className="text-cyan-400" /> {label}
                {remaining !== null && <span className="font-mono text-[10px] text-slate-400">{formatDuration(remaining)}</span>}
              </button>
            ) : (
              <span key={key} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                <User size={12} className="text-slate-500" /> {label}
              </span>
            );
          }

          return (
            <div key={key} className="relative inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-400/10 py-0.5 pl-3 pr-1 text-xs text-cyan-100">
              <span className="mr-1">{label}</span>
              {remaining !== null && <span className="mr-1 font-mono text-[10px] text-cyan-200/80">{formatDuration(remaining)}</span>}
              <button type="button" onClick={() => setMenuKey(menuKey === key ? null : key)} className="rounded-full p-1 text-cyan-300 hover:bg-white/10" aria-label="Player actions">
                <MoreVertical size={13} />
              </button>

              {menuKey === key && (
                <div className="absolute left-0 top-full z-20 mt-1 min-w-[140px] rounded-xl border border-white/15 bg-slate-900/95 p-1 shadow-xl backdrop-blur-md">
                  {canView && <button type="button" onClick={() => { setMenuKey(null); onViewPlayerProfile({ ...player, payment_session: session }, players); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 hover:bg-cyan-500/20"><UserRound size={13} /> Profile</button>}
                  {canLeave && <button type="button" onClick={() => { setMenuKey(null); onLeaveFlexiblePlayer?.(session, player); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-amber-500/20"><LogOut size={13} /> Mark Left</button>}
                  {canTransferPlayers && <button type="button" onClick={() => { setMenuKey(null); onTransferPlayer?.(session, player); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"><ArrowRightLeft size={13} /> Move Station</button>}
                </div>
              )}
            </div>
          );
        })}

        {players.length === 0 && playerNames.length === 0 && <span className="text-xs text-slate-500 italic">No players recorded</span>}

        {canAddPlayer && canManageSessions && (
          <button type="button" onClick={() => onAddPlayerToSession?.(session)} className="inline-flex items-center gap-1 rounded-full border border-dashed border-cyan-400/40 bg-cyan-400/5 px-3 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-400/20 transition">
            <Plus size={13} /> Add Player
          </button>
        )}
      </div>
    </div>
  );
}

// --- OVERVIEW PANEL ---
export function OverviewPanel({
  status, id, session, canAdvanceRound, canManageSessions, awaitingPayment = false, gamerMode = false, requestEndMode = gamerMode, gameLabel, isPending, runAction,
  openRoundResultForm, requestCancelSession, onStartSession, onAddExtraTime, onPauseSession, onEndSession, onResumeSession,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {status === 'waiting' && (
          <>
            <ActionButton icon={Play} label="Start" tone="primary" onClick={() => runAction(onStartSession, id, 'start', 'Round started')} disabled={!canManageSessions} pending={isPending(id, 'start')} />
            <ActionButton icon={Plus} label="Extra time" tone="warnSoft" onClick={() => runAction(onAddExtraTime, id, 'extra', 'Extra time added')} disabled={!canManageSessions} pending={isPending(id, 'extra')} />
          </>
        )}
        {status === 'playing' && (
          <>
            <ActionButton icon={SkipForward} label="New round" tone={canAdvanceRound ? 'accentSolid' : 'accent'} onClick={() => openRoundResultForm(session)} disabled={!canManageSessions || !canAdvanceRound} pending={isPending(id, 'continue')} />
            <ActionButton icon={Plus} label="Extra time" tone="warnSoft" onClick={() => runAction(onAddExtraTime, id, 'extra', 'Extra time added')} disabled={!canManageSessions} pending={isPending(id, 'extra')} />
            <ActionButton icon={Pause} label="Pause" onClick={() => runAction(onPauseSession, id, 'pause', 'Session paused')} disabled={!canManageSessions} pending={isPending(id, 'pause')} />
            <ActionButton icon={SquareStop} label={requestEndMode ? 'Request end' : 'End'} tone="warn" onClick={() => runAction(onEndSession, id, 'end')} disabled={!canManageSessions} pending={isPending(id, 'end')} />
          </>
        )}
        {status === 'paused' && (
          awaitingPayment ? (
            <>
              <p className="mr-auto text-xs text-amber-200">Gameplay has stopped. Waiting for payment confirmation.</p>
              {!requestEndMode && <ActionButton icon={SquareStop} label="Finish session" tone="warn" onClick={() => runAction(onEndSession, id, 'end')} disabled={!canManageSessions} pending={isPending(id, 'end')} />}
            </>
          ) : <>
            <ActionButton icon={RotateCcw} label="Resume" tone="primary" onClick={() => runAction(onResumeSession, id, 'resume', 'Session resumed')} disabled={!canManageSessions} pending={isPending(id, 'resume')} />
            <ActionButton icon={SkipForward} label="New round" tone="accent" onClick={() => openRoundResultForm(session)} disabled={!canManageSessions || !canAdvanceRound} pending={isPending(id, 'continue')} />
            <ActionButton icon={Plus} label="Extra time" tone="warnSoft" onClick={() => runAction(onAddExtraTime, id, 'extra', 'Extra time added')} disabled={!canManageSessions} pending={isPending(id, 'extra')} />
            <ActionButton icon={SquareStop} label={requestEndMode ? 'Request end' : 'End'} tone="warn" onClick={() => runAction(onEndSession, id, 'end')} disabled={!canManageSessions} pending={isPending(id, 'end')} />
          </>
        )}
        {status === 'finished' && <p className="text-xs text-slate-500">Session complete.</p>}
        {status === 'cancelled' && <p className="text-xs text-slate-500">Session cancelled.</p>}
      </div>

      {!['finished', 'cancelled'].includes(status) && !awaitingPayment && (
        <div className="pt-2 border-t border-white/5">
          <button type="button" onClick={() => requestCancelSession(id, gameLabel)} disabled={!canManageSessions} className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 transition disabled:opacity-40">
            <Ban size={13} /> Cancel session
          </button>
        </div>
      )}
    </div>
  );
}

// --- ROUNDS PANEL WITH ACCORDION & ROUND ACTIONS ---
export function RoundsPanel({ rounds, sessionPlayers = [], sessionPayments = [], expandedRoundNumber, setExpandedRoundNumber, onEditRoundResult, onDeleteRound }) {
  const [activeRoundMenu, setActiveRoundMenu] = useState(null);

  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
      {rounds.length === 0 ? (
        <p className="text-xs text-slate-500">No rounds recorded yet.</p>
      ) : (
        <div className="space-y-2">
          {rounds.map((round) => {
            const key = round.round_number ?? round.roundNumber ?? 'unknown';
            const roundNumber = Number(key);
            const isExpanded = String(expandedRoundNumber) === String(key);
            const events = Array.isArray(round.events) ? round.events : [];
            const roundPlayers = Array.isArray(round.players) && round.players.length > 0 ? round.players : sessionPlayers;
            const roundPayments = sessionPayments.filter((payment) => (
              Number(payment.round_number) === roundNumber
              && String(payment.payment_status || '').toLowerCase() === 'paid'
            ));
            const paidPlayerIds = new Set(roundPayments.map((payment) => String(payment.session_player_id)));
            const paidPlayers = roundPlayers.filter((player) => (
              player?.session_player_id != null && paidPlayerIds.has(String(player.session_player_id))
            ));
            const players = roundPlayers.map((p) => p?.nickname || p?.username || `Player ${p?.player_id || ''}`.trim()).filter(Boolean);
            const paymentSummary = roundPlayers.length > 0
              ? `${paidPlayers.length}/${roundPlayers.length} paid`
              : roundPayments.length > 0 ? 'Paid' : 'No payment';
            const duration = getDuration(round.started_at, round.ended_at);

            return (
              <div key={key} className="rounded-xl border border-white/10 bg-black/30 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2.5">
                  {/* Dropdown Toggle Button */}
                  <button type="button" onClick={() => setExpandedRoundNumber((val) => (String(val) === String(key) ? null : key))} className="flex flex-1 items-center justify-between gap-3 text-left" aria-expanded={isExpanded}>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">Round {key}</span>
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-300 border border-white/10">{formatRoundStatus(round.round_status || round.status)}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                          paidPlayers.length === roundPlayers.length && roundPlayers.length > 0
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                            : paidPlayers.length > 0
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                              : 'bg-white/5 text-slate-400 border-white/10'
                        }`}>{paymentSummary}</span>
                        {duration && <span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock size={10} /> {duration}</span>}
                      </div>
                      <p className="mt-1 text-[10px] text-slate-400 truncate">
                        {formatDateTime(round.started_at)} {players.length > 0 ? `• ${players.join(', ')}` : ''}
                      </p>
                    </div>
                    <ChevronDown size={14} className={`text-slate-500 transition-transform mr-2 ${isExpanded ? 'rotate-180 text-cyan-300' : ''}`} />
                  </button>

                  {/* Individual Round Context Menu */}
                  <div className="relative">
                    <button type="button" onClick={() => setActiveRoundMenu(activeRoundMenu === key ? null : key)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition" aria-label="Round options">
                      <MoreVertical size={14} />
                    </button>

                    {activeRoundMenu === key && (
                      <div className="absolute right-0 top-full z-20 mt-1 min-w-[130px] rounded-xl border border-white/15 bg-slate-900/95 p-1 shadow-xl backdrop-blur-md text-xs">
                        <button type="button" onClick={() => { setActiveRoundMenu(null); setExpandedRoundNumber(key); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-200 hover:bg-cyan-500/20">
                          <FileText size={12} /> View Details
                        </button>
                        {onEditRoundResult && (
                          <button type="button" onClick={() => { setActiveRoundMenu(null); onEditRoundResult?.(round); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-cyan-200 hover:bg-cyan-500/20">
                            <Edit2 size={12} /> Edit Result
                          </button>
                        )}
                        {onDeleteRound && (
                          <button type="button" onClick={() => { setActiveRoundMenu(null); onDeleteRound?.(round); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/20">
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Dropdown Content */}
                {isExpanded && (
                  <div className="border-t border-white/5 bg-black/20 p-3 text-xs space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 bg-white/[0.02] p-2 rounded-lg border border-white/5">
                      <div>Start: <span className="text-slate-200">{formatDateTime(round.started_at) || 'N/A'}</span></div>
                      <div>End: <span className="text-slate-200">{formatDateTime(round.ended_at) || 'In progress'}</span></div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Round payments</p>
                      {roundPlayers.length > 0 ? roundPlayers.map((player, index) => {
                        const playerPayment = roundPayments.find((payment) => (
                          player?.session_player_id != null
                          && String(payment.session_player_id) === String(player.session_player_id)
                        ));
                        const playerName = player?.nickname || player?.username || `Player ${player?.player_id || index + 1}`;
                        return (
                          <div key={player?.session_player_id ?? player?.player_id ?? `${key}-payment-${index}`} className="flex items-center justify-between gap-3 rounded border border-white/5 bg-black/30 p-2 text-[11px]">
                            <span className="truncate text-slate-200">{playerName}</span>
                            {playerPayment ? (
                              <span className="shrink-0 font-semibold text-emerald-300">
                                Paid · {Number(playerPayment.amount || 0)} Br
                              </span>
                            ) : (
                              <span className="shrink-0 text-amber-300">Unpaid</span>
                            )}
                          </div>
                        );
                      }) : (
                        <p className="text-[10px] text-slate-500 italic">No player payment records for this round.</p>
                      )}
                    </div>

                    {events.length > 0 ? (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Events</p>
                        {events.map((evt, idx) => (
                          <div key={evt.history_id ?? `${key}-${idx}`} className="rounded border border-white/5 bg-black/30 p-2 text-[11px]">
                            <div className="flex justify-between text-white font-medium">
                              <span>{formatEventType(evt.event_type)}</span>
                              <span className="text-[10px] text-slate-500">{formatDateTime(evt.created_at)}</span>
                            </div>
                            {(evt.status_before || evt.status_after) && (
                              <p className="mt-0.5 text-[10px] text-slate-400">{formatRoundStatus(evt.status_before)} → {formatRoundStatus(evt.status_after)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-[10px] text-slate-500 italic">No detailed events for this round.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- PRICING PANEL WITH EXPLICIT MAIN + SYSTEM COST BREAKDOWN ---
export function PricingPanel({ session, pricing, extraTimeCount, gameLabel, canRecordPayments = false, onPayUnpaid }) {
  const mainCost = Number(pricing.sessionMainPrice || 0) + Number(pricing.extraRoundPrice || 0) + Number(pricing.extraTimePrice || 0);
  const systemCost = Number(pricing.systemPaid || 0);
  const payments = Array.isArray(session.session_payments) ? session.session_payments : [];
  const paidPayments = payments.filter((payment) => String(payment.payment_status || '').toLowerCase() === 'paid');
  const sessionPayments = paidPayments.filter((payment) => payment.round_number == null);
  const rounds = Array.isArray(session.rounds) && session.rounds.length > 0
    ? session.rounds
    : Array.from({ length: Math.max(Number(pricing.roundCount || 0), 0) }, (_, index) => ({
      round_number: index + 1,
    }));
  const currentPlayers = Array.isArray(session.players) ? session.players : [];
  const paymentRounds = rounds.filter((round) => (
    Number(round.round_number ?? round.roundNumber) > 0
  )).map((round) => {
    const roundNumber = Number(round.round_number ?? round.roundNumber);
    const roundPayments = paidPayments.filter((payment) => Number(payment.round_number) === roundNumber);
    const players = Array.isArray(round.players) && round.players.length > 0 ? round.players : currentPlayers;
    const participantCount = players.length
      || Math.max(Number(round.player_count || session.player_count || 1), 1);
    const paidPlayerCount = sessionPayments.length > 0
      || roundPayments.some((payment) => payment.session_player_id == null)
      ? participantCount
      : players.length > 0
        ? players.filter((player) => roundPayments.some((payment) => (
          player?.session_player_id != null
          && String(payment.session_player_id) === String(player.session_player_id)
        ))).length
        : Math.min(
          participantCount,
          new Set(roundPayments.map((payment) => String(payment.session_player_id))).size
        );
    return {
      participantCount,
      paidPlayerCount,
    };
  });
  const paidPlayerRounds = paymentRounds.reduce((total, round) => total + round.paidPlayerCount, 0);
  const totalPlayerRounds = paymentRounds.reduce((total, round) => total + round.participantCount, 0);
  const unpaidPlayerRounds = Math.max(totalPlayerRounds - paidPlayerRounds, 0);
  const paidAmount = paidPayments.reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const unpaidEntries = getUnpaidPlayerRoundEntries(session);
  const unpaidAmount = unpaidEntries.length > 0
    ? unpaidEntries.reduce((total, entry) => (
      total
      + (entry.rounds.length * Number(pricing.sessionMainPrice || 0))
      + (Math.max(Number(session.extra_time_count || 0), 0) * Number(pricing.extraPrice || 0))
    ), 0)
    : unpaidPlayerRounds * Number(pricing.sessionMainPrice || 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-sm space-y-2">
      <div className="flex justify-between text-slate-300"><span>Base round</span><span className="text-white font-medium">{pricing.sessionMainPrice} Br</span></div>
      <div className="flex justify-between text-slate-300"><span>Extra rounds ({pricing.extraRoundCount} × {pricing.sessionMainPrice} Br)</span><span className="text-white font-medium">{pricing.extraRoundPrice} Br</span></div>
      <div className="flex justify-between text-slate-300"><span>Extra time ({extraTimeCount} × {pricing.extraPrice} Br)</span><span className="text-white font-medium">{pricing.extraTimePrice} Br</span></div>
      <div className="flex justify-between text-slate-300"><span>System cost</span><span className="text-white font-medium">{pricing.systemPaid} Br</span></div>

      {/* Explicit breakdown separating Main Price + System Cost */}
      <div className="flex justify-between items-center pt-2 mt-2 border-t border-white/10 text-sm font-bold">
        <span className="text-slate-200">Total (Main + System Cost)</span>
        <span className="text-amber-300 font-mono text-base">
          {mainCost} Br + {systemCost} Br = {pricing.totalPaid} Br
        </span>
      </div>

      <p className="mt-2 text-[11px] text-slate-500">{gameLabel} • {session.game_rule || 'Standard rules'}</p>

      <div className="mt-3 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-white">Payment totals</h4>
            <p className="mt-0.5 text-[10px] text-slate-400">Totals are based on each player’s played rounds.</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-300">Paid total</p>
            <p className="mt-1 text-xl font-black text-white">{paidAmount.toLocaleString()} Br</p>
            <p className="mt-1 text-[10px] text-emerald-100/70">{paidPlayerRounds} player-round{paidPlayerRounds === 1 ? '' : 's'} paid</p>
          </div>
          <button
            type="button"
            onClick={() => onPayUnpaid?.(session)}
            disabled={!canRecordPayments || unpaidPlayerRounds === 0 || unpaidEntries.length === 0}
            className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-left transition enabled:hover:border-amber-300/50 enabled:hover:bg-amber-400/10 disabled:cursor-default disabled:opacity-80"
            aria-label={`Pay ${unpaidAmount.toLocaleString()} Br for ${unpaidPlayerRounds} unpaid player-rounds`}
          >
            <p className="text-[10px] font-bold uppercase tracking-wide text-amber-300">Unpaid total</p>
            <p className="mt-1 text-xl font-black text-white">{unpaidAmount.toLocaleString()} Br</p>
            <p className="mt-1 text-[10px] text-amber-100/70">{unpaidPlayerRounds} player-round{unpaidPlayerRounds === 1 ? '' : 's'} unpaid{canRecordPayments && unpaidPlayerRounds > 0 ? ' · Click to pay' : ''}</p>
          </button>
        </div>
      </div>
    </div>
  );
}