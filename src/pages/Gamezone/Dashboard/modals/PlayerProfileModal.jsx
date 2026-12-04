import { useState } from 'react';
import { History, Loader2, X, ChevronDown, ChevronUp, Plus, CheckCircle2, UserPlus, CreditCard } from 'lucide-react';
import SearchableDropdown from '../../components/SearchableDropdown';

export default function PlayerProfileModal({ d }) {
  const {
    modal,
    setModal,
    formError,
    playerProfileLoading,
    playerHistoryFilter,
    setPlayerHistoryFilter,
    showToast,
    closeModal,
    visiblePlayerHistory,
    handlePayPlayerRounds,
    proceedToPlayerPayment,
  } = d;

  const [expandedSessionId, setExpandedSessionId] = useState(null);

  const isMultiple = modal.data?.payment_mode === 'multiple';
  const paymentEntries = modal.data?.payment_entries || [];
  const totalPrice = paymentEntries.reduce((total, entry) => total + entry.amount, 0);

  const toggleSession = (id) => {
    setExpandedSessionId(expandedSessionId === id ? null : id);
  };

  return (
    <>
      {modal.type === 'player-profile' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-fadeIn">
          <div className="bg-[#0b0c16] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-2xl p-4 sm:p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Player Profile</p>
                <h3 className="text-xl font-black text-white tracking-tight">
                  {modal.data?.player?.nickname || modal.data?.player?.username || `Player ${modal.data?.player?.player_id || ''}`}
                </h3>
              </div>
              <button
                onClick={closeModal}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition active:scale-95"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Error Banner */}
            {formError && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs font-medium text-rose-300">
                {formError}
              </div>
            )}

            {playerProfileLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
                <Loader2 size={24} className="animate-spin text-cyan-400" />
                <p className="text-xs">Loading player data...</p>
              </div>
            ) : (
              <>
                {/* Step 1: Mode Switcher */}
                {modal.data?.profilePlayers?.length > 1 && (
                  <div className="mb-4 rounded-2xl bg-white/5 border border-white/10 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        1. Select Mode
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() =>
                          setModal((prev) => {
                            const currentPlayerId = prev.data?.player?.player_id;
                            const currentEntry = (prev.data?.payment_entries || []).filter(
                              (entry) => String(entry.player_id) === String(currentPlayerId)
                            );
                            return {
                              ...prev,
                              data: {
                                ...prev.data,
                                payment_mode: 'single',
                                payment_entries: currentEntry,
                                payment_amount: currentEntry.reduce((tot, e) => tot + e.amount, 0) || '',
                              },
                            };
                          })
                        }
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          !isMultiple
                            ? 'bg-cyan-400 text-black shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Single Player
                      </button>

                      <button
                        type="button"
                        onClick={() => setModal((prev) => ({ ...prev, data: { ...prev.data, payment_mode: 'multiple' } }))}
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          isMultiple
                            ? 'bg-cyan-400 text-black shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Multiple Players
                      </button>
                    </div>

                    {/* Multi-Player Search Input */}
                    {isMultiple && (
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center gap-1">
                          <UserPlus size={12} /> Add More Players
                        </label>
                        <SearchableDropdown
                          value=""
                          onChange={(value) => {
                            const selectedPlayer = modal.data.profilePlayers.find((p) => p.payment_key === value);
                            if (!selectedPlayer) return;
                            const selectedKey = `${selectedPlayer.payment_session?.play_id || selectedPlayer.payment_session?.id}:${selectedPlayer.player_id}`;
                            const isQueued = paymentEntries.some((e) => e.key === selectedKey);
                            
                            if (isQueued) {
                              showToast('Player already added', 'warning');
                              return;
                            }
                            if (selectedPlayer.payment_session) {
                              handlePayPlayerRounds(selectedPlayer.payment_session, selectedPlayer, true);
                            } else {
                              showToast('Player session not found', 'warning');
                            }
                          }}
                          options={modal.data.profilePlayers
                            .filter((p) => p.payment_session)
                            .map((p) => {
                              const name = p?.nickname || p?.username || `Player ${p?.player_id}`;
                              const station = p.payment_session?.station_name || `Session #${p.payment_session?.play_id || p.payment_session?.id}`;
                              const isQueued = paymentEntries.some((e) => e.key === p.payment_key);
                              return {
                                value: p.payment_key,
                                label: name,
                                selected: isQueued,
                                meta: `${isQueued ? 'Added' : 'Tap to Add'} · ${station}`,
                              };
                            })}
                          placeholder="Search player to add..."
                          searchPlaceholder="Search by name..."
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Payment Review Bar */}
                {paymentEntries.length > 0 && (
                  <div className="mb-4 rounded-2xl bg-amber-400/10 border border-amber-400/30 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        2. Cart ({paymentEntries.length})
                      </span>
                      <span className="text-xs font-black text-amber-300">{totalPrice} Br</span>
                    </div>

                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {paymentEntries.map((entry) => (
                        <div key={entry.key} className="flex items-center justify-between gap-2 bg-black/40 rounded-xl px-3 py-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-white">
                              {entry.player?.nickname || entry.player?.username || `Player ${entry.player_id}`}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {entry.round_numbers.length} round(s) · {entry.amount} Br
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal((prev) => ({
                                ...prev,
                                data: {
                                  ...prev.data,
                                  payment_entries: prev.data.payment_entries.filter((item) => item.key !== entry.key),
                                },
                              }))
                            }
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={proceedToPlayerPayment}
                      className="w-full py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-black text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-400/10 active:scale-[0.98]"
                    >
                      <CreditCard size={15} />
                      Pay Total {totalPrice} Br
                    </button>
                  </div>
                )}

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {[
                    ['Rounds', modal.data?.stats?.total_play_amount ?? 0],
                    ['Won', `${Number(modal.data?.stats?.total_won_amount || 0)} Br`, 'text-emerald-400'],
                    ['Lost', `${Number(modal.data?.stats?.total_lost_amount || 0)} Br`, 'text-rose-400'],
                  ].map(([label, val, color]) => (
                    <div key={label} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                      <p className="text-[10px] font-medium text-slate-400">{label}</p>
                      <p className={`text-sm font-extrabold mt-0.5 ${color || 'text-white'}`}>{val}</p>
                    </div>
                  ))}
                </div>

                {/* Step 3: History & Unpaid Sessions */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5">
                      <History size={14} className="text-cyan-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Play History</span>
                    </div>

                    <div className="flex bg-black/40 p-0.5 rounded-lg border border-white/10">
                      {[
                        ['open', 'Unpaid'],
                        ['all', 'All'],
                      ].map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPlayerHistoryFilter(val)}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition ${
                            playerHistoryFilter === val
                              ? 'bg-cyan-400 text-black'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visiblePlayerHistory.length > 0 ? (
                    <div className="space-y-2">
                      {visiblePlayerHistory.map((session) => {
                        const totalRounds = Math.max(Number(session.play_amount || 0), 1);
                        const paidRoundsCount = Number(session.paid_round_count || 0);
                        const isUnpaid = String(session.payment_status || '').toLowerCase() !== 'paid';
                        const canPay = paidRoundsCount < totalRounds && ['playing', 'paused', 'finished'].includes(String(session.status || '').toLowerCase());
                        const isExpanded = expandedSessionId === session.play_id;

                        return (
                          <div
                            key={session.play_id}
                            className="bg-black/40 border border-white/10 rounded-xl overflow-hidden transition"
                          >
                            <div className="p-3 flex items-center justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="truncate text-xs font-bold text-white">
                                    {session.station_name || 'Station'}
                                  </p>
                                  {isUnpaid ? (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-400/20 text-amber-300">
                                      Unpaid
                                    </span>
                                  ) : (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-400/20 text-emerald-300 flex items-center gap-0.5">
                                      <CheckCircle2 size={10} /> Paid
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  {session.game_name || 'Game'} · {totalRounds} round(s)
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                {canPay && (
                                  <button
                                    type="button"
                                    onClick={() => handlePayPlayerRounds(session, modal.data.player, isMultiple)}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-extrabold transition flex items-center gap-1 active:scale-95"
                                  >
                                    <Plus size={12} />
                                    Pay
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => toggleSession(session.play_id)}
                                  className="p-1 text-slate-400 hover:text-white"
                                  aria-label="Toggle details"
                                >
                                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </button>
                              </div>
                            </div>

                            {/* Collapsible Details */}
                            {isExpanded && (
                              <div className="px-3 pb-3 pt-1 border-t border-white/5 bg-white/[0.02]">
                                <p className="text-[9px] text-slate-500 mb-2">
                                  Started: {session.started_at ? new Date(session.started_at).toLocaleString() : 'N/A'}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {Array.from({ length: totalRounds }, (_, i) => i + 1).map((round) => {
                                    const res = (session.round_results || []).find((r) => Number(r.round_number) === round);
                                    const isPaidRound = (session.round_payments || []).some((p) => Number(p.round_number) === round);

                                    return (
                                      <span
                                        key={round}
                                        className={`px-2 py-0.5 rounded text-[9px] font-semibold ${
                                          isPaidRound
                                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                                        }`}
                                      >
                                        R{round}: {res?.result || 'Pending'} {res?.score != null ? `(${res.score}pt)` : ''}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-black/20 border border-white/5 text-center text-xs text-slate-500">
                      No play history found.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}