import { Loader2, X, Tv, Trash2 } from 'lucide-react';
import StationAPI from '../../../../api/modules/stations.api';
import SearchableDropdown from '../../components/SearchableDropdown';

export default function StationModal({ d }) {
  const {
    games,
    modal,
    isSubmitting,
    formError,
    setFormError,
    newStation,
    setNewStation,
    closeModal,
    handleCreate,
    handleDeleteStation,
    handleUpdateStation,
  } = d;

  if (modal.type !== 'station') return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400';
      case 'Occupied':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-400';
      case 'Maintenance':
        return 'border-rose-500/30 bg-rose-500/10 text-rose-400';
      default:
        return 'border-slate-500/30 bg-slate-500/10 text-slate-300';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = String(newStation.station_name || '').trim();
    if (!newStation.game_id) return setFormError('Select a game');
    if (!trimmedName) return setFormError('Station name is required');
    if (trimmedName.length < 2) return setFormError('Station name must be at least 2 characters');

    const payload = {
      ...newStation,
      station_name: trimmedName,
      status: newStation.status || 'Available',
    };

    if (modal.data?.id) {
      handleUpdateStation(modal.data.id, payload);
      return;
    }
    handleCreate('station', payload, StationAPI.create, '🚀 Station deployed!');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-fadeIn">
      
      {/* Modal Container */}
      <div className="relative overflow-hidden bg-[#090914] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp">
        
        {/* TV Icon Background Watermark */}
        <div className="absolute -right-10 -bottom-10 pointer-events-none opacity-[0.03] text-[#00F0FF] transform -rotate-12 select-none">
          <Tv size={290} />
        </div>

        {/* Soft Radial Ambient Glow */}
        <div className="absolute -right-8 -bottom-8 w-64 h-64 bg-[#00F0FF]/5 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative z-10 flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20 shadow-[0_0_15px_rgba(0,240,255,0.08)]">
              <Tv size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                {modal.data?.id ? 'Station Profile' : 'Deploy Station'}
              </h3>
              <p className="text-xs text-slate-400 font-normal mt-0.5">
                {modal.data?.id ? 'Manage hardware & game configuration' : 'Set up a new gaming station'}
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

        {/* Station Profile Quick Card (Edit Mode) */}
        {modal.data?.id && (
          <div className="relative z-10 mb-4 rounded-xl border border-[#00F0FF]/20 bg-[#00F0FF]/5 p-3.5 text-xs text-slate-200 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#00F0FF] font-semibold">Active Station</div>
                <div className="mt-0.5 text-sm font-bold text-white">{modal.data.station_name || 'Unnamed station'}</div>
              </div>
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusColor(newStation.status || modal.data.status)}`}>
                {newStation.status || modal.data.status || 'Available'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-slate-400">
              <div className="rounded-lg bg-black/40 border border-white/5 px-2.5 py-1.5">
                <span className="text-slate-500">ID:</span> #{modal.data.id}
              </div>
              <div className="rounded-lg bg-black/40 border border-white/5 px-2.5 py-1.5">
                <span className="text-slate-500">QR Code:</span> STATION-{modal.data.id}
              </div>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="relative z-10 space-y-3.5">
          
          {/* Game Selector */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Assigned Game <span className="text-[#00F0FF]/60">*</span>
            </label>
            <SearchableDropdown
              label="Game"
              value={newStation.game_id}
              onChange={(_, nextValue) => setNewStation({ ...newStation, game_id: nextValue })}
              options={games.map((g) => ({
                value: g.id,
                label: g.game_name,
                meta: g.game_type || `Game #${g.id}`,
              }))}
              placeholder="Select assigned game"
              searchPlaceholder="Search games..."
            />
          </div>

          {/* Station Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Station Name</span>
              <span className="text-[10px] text-[#00F0FF]/60 font-normal">* Required</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Station 01, VIP Station"
              value={newStation.station_name || ''}
              onChange={e => {
                if (formError) setFormError('');
                setNewStation({ ...newStation, station_name: e.target.value });
              }}
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF]/50 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-[#00F0FF]/15"
            />
          </div>

          {/* Status Dropdown */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Station Status
            </label>
            <select
              value={newStation.status || 'Available'}
              onChange={e => setNewStation({ ...newStation, status: e.target.value })}
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF]/50 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-all focus:ring-2 focus:ring-[#00F0FF]/15"
            >
              <option value="Available" className="bg-[#090914] text-emerald-400">Available</option>
              <option value="Occupied" className="bg-[#090914] text-amber-400">Occupied</option>
              <option value="Maintenance" className="bg-[#090914] text-rose-400">Maintenance</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-[#00C2D1] to-[#008B99] hover:from-[#00D8E6] hover:to-[#00A2B3] rounded-xl py-2.5 text-black font-bold text-xs active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-[#00F0FF]/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin text-black" />
                  <span>Saving...</span>
                </>
              ) : modal.data?.id ? (
                'Save Changes'
              ) : (
                'Deploy Station'
              )}
            </button>

            {modal.data?.id && (
              <button
                type="button"
                onClick={() => handleDeleteStation(modal.data.id)}
                className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-bold active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}