import { Loader2, X, Plus, Minus, Gamepad2 } from 'lucide-react';
import GameAPI from '../../../../api/modules/games.api';

export default function GameModal({ d }) {
  const {
    modal,
    isSubmitting,
    formError,
    setFormError,
    newGame,
    setNewGame,
    closeModal,
    isEditingGame,
    handleCreate,
    handleUpdateGame,
  } = d;

  if (modal.type !== 'game') return null;

  const quickPlayerCounts = [1, 2, 4, 8];

  const updateMaxPlayers = (delta) => {
    const current = parseInt(newGame.max_players, 10) || 1;
    const nextVal = Math.max(1, current + delta);
    setNewGame({ ...newGame, max_players: nextVal });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newGame.game_name?.trim()) {
      return setFormError('Game name is required');
    }
    setFormError('');

    if (isEditingGame) {
      handleUpdateGame(modal.data.id, newGame);
      return;
    }
    handleCreate('game', newGame, GameAPI.create, '✨ Game created!');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-fadeIn">
      
      {/* Modal Container */}
      <div className="relative overflow-hidden bg-[#090914] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp">
        
        {/* ONLY THIS CHANGED: Large Muted Gamepad Background Watermark set to Gaming Pink */}
        <div className="absolute -right-12 -bottom-12 pointer-events-none opacity-[0.03] text-[#FF007F] transform -rotate-12 select-none">
          <Gamepad2 size={280} />
        </div>
        
        {/* Soft Dim Radial Glow behind content */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative z-10 flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20 shadow-[0_0_15px_rgba(0,240,255,0.08)]">
              <Gamepad2 size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                {isEditingGame ? 'Edit Game' : 'Add New Game'}
              </h3>
              <p className="text-xs text-slate-400 font-normal mt-0.5">
                {isEditingGame ? 'Update existing game details' : 'Configure details for your game'}
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={closeModal} 
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all active:scale-90 border border-white/5"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Error Banner */}
        {formError && (
          <div className="relative z-10 mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
            {formError}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="relative z-10 space-y-3.5">
          
          {/* Game Name Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Game Name</span>
              <span className="text-[10px] text-[#00F0FF]/60 font-normal">* Required</span>
            </label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. EA Sports FC 24"
              value={newGame.game_name || ''}
              onChange={e => {
                if (formError) setFormError('');
                setNewGame({ ...newGame, game_name: e.target.value });
              }}
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF]/50 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-[#00F0FF]/15"
            />
          </div>

          {/* Type / Genre Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Type / Genre
            </label>
            <input
              type="text"
              placeholder="e.g. FIFA, Racing, Fighting"
              value={newGame.game_type || ''}
              onChange={e => setNewGame({ ...newGame, game_type: e.target.value })}
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF]/50 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-[#00F0FF]/15"
            />
          </div>

          {/* Max Players Counter & Quick Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Max Players
            </label>
            <div className="flex items-center gap-2">
              
              {/* Stepper Control */}
              <div className="flex items-center bg-black/50 border border-white/10 rounded-xl p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => updateMaxPlayers(-1)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all active:scale-90"
                >
                  <Minus size={13} />
                </button>
                <input
                  type="number"
                  min="1"
                  value={newGame.max_players || 1}
                  onChange={e => setNewGame({ ...newGame, max_players: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                  className="w-10 text-center bg-transparent text-xs text-white font-bold outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => updateMaxPlayers(1)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all active:scale-90"
                >
                  <Plus size={13} />
                </button>
              </div>

              {/* Quick Choice Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full">
                {quickPlayerCounts.map((count) => {
                  const isSelected = parseInt(newGame.max_players, 10) === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setNewGame({ ...newGame, max_players: count })}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF]'
                          : 'bg-white/5 border border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                      }`}
                    >
                      {count} {count === 1 ? 'Solo' : 'P'}
                    </button>
                  );
                })}
              </div>

            </div>
          </div>

          {/* Description Textarea */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Short Description
            </label>
            <textarea
              rows={3}
              placeholder="Short Description"
              value={newGame.description || ''}
              onChange={e => setNewGame({ ...newGame, description: e.target.value })}
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF]/50 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 resize-none outline-none transition-all focus:ring-2 focus:ring-[#00F0FF]/15"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              className="w-1/3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-2.5 text-slate-300 font-medium text-xs active:scale-95 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-2/3 bg-gradient-to-r from-[#00C2D1] to-[#008B99] hover:from-[#00D8E6] hover:to-[#00A2B3] rounded-xl py-2.5 text-black font-bold text-xs active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-[#00F0FF]/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin text-black" />
                  <span>Saving...</span>
                </>
              ) : isEditingGame ? (
                'Update Game'
              ) : (
                'Create Game'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}