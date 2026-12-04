import React from 'react';
import { Users, UserCheck, Shield, Zap, CreditCard, Plus, Minus, Info } from 'lucide-react';
import SearchableDropdown from '../../components/SearchableDropdown';

export function SessionSetupFields({
  newSession,
  setNewSession,
  gameDetails,
  getDefaultPlayerCount,
  selectedSessionDetail,
  plannedUpfrontTotal,
  plannedPlayerCount,
  plannedRoundPrice,
  manualPlayerCandidates,
  manualPlayerLoading,
  availableMaterials = [],
}) {
  const isRandom = Boolean(newSession.assign_random_player);
  const isBeforeGame = newSession.payment_timing === 'Before Game';
  const playerCount = Math.max(1, Number(newSession.player_count || 1));
  const plannedRounds = Math.max(1, Number(newSession.planned_rounds || 1));

  // Toggle Player Assignment Mode
  const handleRandomToggle = (assignRandom) => {
    setNewSession((prev) => {
      const selectedDetail = prev.detail_id
        ? gameDetails.find((item) => String(item.id) === String(prev.detail_id))
        : null;
      const nextPlayerCount = assignRandom
        ? getDefaultPlayerCount(selectedDetail || { max_players: prev.player_count || 2 })
        : Math.max(Number(prev.player_count || 1), 1);

      return {
        ...prev,
        assign_random_player: assignRandom,
        player_count: nextPlayerCount,
        player_material_ids: (prev.player_material_ids || []).slice(0, nextPlayerCount),
        player_nicknames: Array.from({ length: nextPlayerCount }, (_, index) => {
          const existing = prev.player_nicknames?.[index];
          return existing ? existing : '';
        }),
      };
    });
  };

  // Adjust Number Counts
  const handleCountChange = (field, delta) => {
    setNewSession((prev) => {
      const currentVal = Number(prev[field] || 1);
      const nextVal = Math.max(1, currentVal + delta);

      if (field === 'player_count') {
        return {
          ...prev,
          player_count: nextVal,
          player_material_ids: (prev.player_material_ids || []).slice(0, nextVal),
          player_nicknames: Array.from({ length: nextVal }, (_, index) => {
            const existing = prev.player_nicknames?.[index];
            return existing ? existing : '';
          }),
        };
      }

      return { ...prev, [field]: nextVal };
    });
  };

  return (
    <div className="space-y-5 text-xs text-slate-100 font-sans">
      
      {/* STEP 1: PLAYER MODE */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold tracking-wide text-slate-400 flex items-center gap-2">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px]">1</span>
          PLAYER ASSIGNMENT
        </label>
        
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleRandomToggle(true)}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
              isRandom
                ? 'bg-cyan-500/10 border-cyan-400 text-white ring-1 ring-cyan-400/30'
                : 'bg-slate-900/40 border-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users size={20} className={isRandom ? 'text-cyan-400' : 'text-slate-500'} />
            <div>
              <div className="font-semibold text-xs text-white">Auto / Walk-in</div>
              <div className="text-[10px] text-slate-400">Quick placeholders</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRandomToggle(false)}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
              !isRandom
                ? 'bg-cyan-500/10 border-cyan-400 text-white ring-1 ring-cyan-400/30'
                : 'bg-slate-900/40 border-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck size={20} className={!isRandom ? 'text-cyan-400' : 'text-slate-500'} />
            <div>
              <div className="font-semibold text-xs text-white">Registered</div>
              <div className="text-[10px] text-slate-400">Search or Scan QR</div>
            </div>
          </button>
        </div>
      </div>

      {/* STEP 2: SESSION MODE */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold tracking-wide text-slate-400 flex items-center gap-2">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px]">2</span>
          SESSION MODE
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setNewSession((prev) => ({ ...prev, mode: 'strict' }))}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
              (newSession.mode || 'strict') === 'strict'
                ? 'bg-slate-800 border-white/20 text-white font-medium'
                : 'bg-slate-900/30 border-white/5 text-slate-400'
            }`}
          >
            <Shield size={16} className={(newSession.mode || 'strict') === 'strict' ? 'text-emerald-400' : 'text-slate-500'} />
            <div>
              <div className="text-xs font-semibold text-white">Strict Start</div>
              <div className="text-[10px] text-slate-400">Start together</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setNewSession((prev) => ({ ...prev, mode: 'flexible' }))}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
              newSession.mode === 'flexible'
                ? 'bg-slate-800 border-white/20 text-white font-medium'
                : 'bg-slate-900/30 border-white/5 text-slate-400'
            }`}
          >
            <Zap size={16} className={newSession.mode === 'flexible' ? 'text-amber-400' : 'text-slate-500'} />
            <div>
              <div className="text-xs font-semibold text-white">Flexible Join</div>
              <div className="text-[10px] text-slate-400">Join mid-game</div>
            </div>
          </button>
        </div>
      </div>

      {/* STEP 3: PAYMENT & BILLING */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-amber-400" />
            <span className="text-xs font-semibold text-white">Payment Timing</span>
          </div>

          <div className="flex bg-black/50 p-1 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setNewSession((prev) => ({ ...prev, payment_timing: 'After Game' }))}
              className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                !isBeforeGame ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              Post-Pay
            </button>
            <button
              type="button"
              onClick={() => setNewSession((prev) => ({ ...prev, payment_timing: 'Before Game' }))}
              className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                isBeforeGame ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              Pre-Pay
            </button>
          </div>
        </div>

        {/* Pre-Pay Options */}
        {isBeforeGame && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-2 gap-2 items-center">
              <div>
                <label className="text-[10px] text-slate-400 font-medium block mb-1">Planned Rounds</label>
                <div className="flex items-center justify-between h-8 rounded-lg border border-white/10 bg-black/40 px-2">
                  <button
                    type="button"
                    onClick={() => handleCountChange('planned_rounds', -1)}
                    className="h-5 w-5 rounded bg-white/10 text-white flex items-center justify-center active:scale-95"
                  >
                    <Minus size={10} />
                  </button>
                  <span className="text-xs font-bold text-white">{plannedRounds}</span>
                  <button
                    type="button"
                    onClick={() => handleCountChange('planned_rounds', 1)}
                    className="h-5 w-5 rounded bg-white/10 text-white flex items-center justify-center active:scale-95"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-medium block mb-1">Payment Method</label>
                <select
                  value={newSession.payment_method || 'Cash'}
                  onChange={(e) => setNewSession((prev) => ({ ...prev, payment_method: e.target.value }))}
                  className="h-8 w-full rounded-lg border border-white/10 bg-black/40 px-2 text-xs text-white outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="Mobile Banking">Mobile Banking</option>
                </select>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
              <span className="text-[10px] text-amber-200 uppercase font-bold">Total Upfront</span>
              <span className="text-xs font-black text-amber-300">{plannedUpfrontTotal.toFixed(2)} Br</span>
            </div>
          </div>
        )}
      </div>

      {/* STEP 4: PLAYER SELECTION */}
      {isRandom ? (
        <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-white">Player Count</label>
            <div className="flex items-center gap-2 h-8 rounded-lg border border-white/10 bg-black/40 px-2">
              <button
                type="button"
                onClick={() => handleCountChange('player_count', -1)}
                className="h-5 w-5 rounded bg-white/10 text-white flex items-center justify-center active:scale-95"
              >
                <Minus size={10} />
              </button>
              <span className="text-xs font-bold text-cyan-400 w-4 text-center">{playerCount}</span>
              <button
                type="button"
                onClick={() => handleCountChange('player_count', 1)}
                className="h-5 w-5 rounded bg-white/10 text-white flex items-center justify-center active:scale-95"
              >
                <Plus size={10} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Array.from({ length: playerCount }, (_, index) => (
              <div key={`player-${index}`} className="space-y-1.5">
                <input
                  type="text"
                  value={newSession.player_nicknames?.[index] ?? ''}
                  onChange={(event) => {
                    const nextList = [...(newSession.player_nicknames || [])];
                    nextList[index] = event.target.value;
                    setNewSession((prev) => ({ ...prev, player_nicknames: nextList }));
                  }}
                  placeholder={`Player ${index + 1}`}
                  className="h-8 w-full rounded-lg border border-white/10 bg-black/40 px-2.5 text-xs text-white outline-none focus:border-cyan-400"
                />
                {availableMaterials.length > 0 && (
                  <label className="block text-[10px] text-slate-400">
                    Material for Player {index + 1}
                    <select
                      required
                      value={newSession.player_material_ids?.[index] ?? ''}
                      onChange={(event) => {
                        const nextMaterials = [...(newSession.player_material_ids || [])];
                        nextMaterials[index] = event.target.value;
                        setNewSession((prev) => ({ ...prev, player_material_ids: nextMaterials }));
                      }}
                      className="mt-1 h-8 w-full rounded-lg border border-white/10 bg-[#111116] px-2 text-xs text-white outline-none focus:border-cyan-400"
                    >
                      <option value="">Choose material</option>
                      {availableMaterials.map((material) => (
                        <option key={material.material_id} value={material.material_id}>
                          {material.material_name} · {material.quantity} available
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/10 space-y-2">
          <SearchableDropdown
            label="Select Registered Player"
            value={newSession.player_id || ''}
            onChange={(nextValue) => setNewSession((prev) => ({ ...prev, player_id: nextValue }))}
            disabled={manualPlayerLoading}
            options={[
              { value: '', label: 'No player (Generates QR Code)', meta: 'QR Code' },
              ...manualPlayerCandidates.map((candidate) => ({
                value: candidate.player_id,
                label: candidate.nickname || candidate.username || `Player ${candidate.player_id}`,
                meta: 'Ready',
              })),
            ]}
            placeholder={manualPlayerLoading ? 'Loading...' : 'Search player...'}
          />
        </div>
      )}

    </div>
  );
}