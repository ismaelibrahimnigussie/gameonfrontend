import { ArrowUpRight, MapPin, Phone, Coins, Tv, Gamepad2 } from 'lucide-react';

export default function Overview({
  zoneInfo,
  targetProfile,
  games = [],
  creditBalance = 0,
  activeStations = 0,
  occupiedStations = 0,
  availabilityRate = 0,
  onAddGame,
  onAddStation,
  onShowGames,
  onShowStations,
  canManage = false,
}) {
  const zoneName = zoneInfo?.name
    || targetProfile?.name
    || zoneInfo?.owner_name
    || targetProfile?.owner_name
    || 'GameZone';

  return (
    <div className="space-y-6 pt-3 pb-20 animate-fadeIn lg:pt-0 lg:pb-0">
      <section>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300/80">Workspace overview</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Welcome back, <span className="text-violet-200">{zoneName}</span>
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">A quick look at your game floor and zone activity.</p>
      </section>

      <section className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151518] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.18)] transition duration-300 hover:border-violet-300/20 sm:p-6">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/35 to-transparent" />
        <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-violet-500/[0.07] blur-3xl transition duration-500 group-hover:bg-violet-400/[0.12]" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_8px_rgba(167,139,250,0.45)]" />
              Zone wallet
            </p>
            <p className="mt-2 flex items-baseline gap-2 font-mono text-3xl font-semibold tracking-tight text-white transition-colors group-hover:text-violet-50">
              {Number(creditBalance || 0).toLocaleString()}
              <span className="font-sans text-sm font-medium text-violet-200">Br</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-400/[0.08] shadow-[0_8px_28px_rgba(139,92,246,0.1)] transition duration-300 group-hover:scale-105 group-hover:border-violet-200/25">
            <Coins size={21} className="text-violet-200" />
          </div>
        </div>
      </section>

      <section aria-label="Quick actions" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onAddGame}
          disabled={!canManage}
          className="group flex items-center justify-center gap-2 rounded-xl border border-violet-300/20 bg-violet-400/[0.08] px-4 py-3.5 text-xs font-semibold text-violet-100 transition duration-200 hover:-translate-y-0.5 hover:border-violet-200/35 hover:bg-violet-400/[0.13] hover:shadow-[0_10px_28px_rgba(139,92,246,0.1)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Gamepad2 size={16} />
          Add a game
          <ArrowUpRight size={13} className="opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </button>
        <button
          type="button"
          onClick={onAddStation}
          disabled={!canManage || !games.length}
          className="group flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#151518] px-4 py-3.5 text-xs font-semibold text-slate-200 transition duration-200 hover:-translate-y-0.5 hover:border-violet-300/20 hover:bg-[#19181d] hover:shadow-[0_10px_28px_rgba(0,0,0,0.2)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Tv size={16} />
          Deploy a station
          <ArrowUpRight size={13} className="opacity-40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </button>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Floor at a glance</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button type="button" onClick={onShowGames} aria-label={`View games library, ${games.length} games`} className="group rounded-xl border border-white/[0.07] bg-[#151518] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-violet-300/20 hover:bg-[#19181d] hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60">
            <p className="text-[10px] font-medium text-slate-500">Total games</p>
            <p className="mt-2 flex items-center justify-between text-2xl font-semibold tabular-nums text-white">{games.length}<ArrowUpRight size={14} className="text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-200" /></p>
            <p className="mt-1 text-[10px] text-slate-500">View game library</p>
          </button>
          <button type="button" onClick={onShowStations} aria-label={`View stations, ${activeStations} active`} className="group rounded-xl border border-white/[0.07] bg-[#151518] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300/20 hover:bg-[#171a19] hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50">
            <p className="text-[10px] font-medium text-slate-500">Active stations</p>
            <p className="mt-2 flex items-center justify-between text-2xl font-semibold tabular-nums text-emerald-300">{activeStations}<ArrowUpRight size={14} className="text-emerald-300/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-200" /></p>
            <p className="mt-1 text-[10px] text-emerald-200/70">Ready for play · view stations</p>
          </button>
          <button type="button" onClick={onShowStations} aria-label={`View occupied stations, ${occupiedStations} in use`} className="group rounded-xl border border-white/[0.07] bg-[#151518] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-rose-300/20 hover:bg-[#1a1718] hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50">
            <p className="text-[10px] font-medium text-slate-500">Occupied</p>
            <p className="mt-2 flex items-center justify-between text-2xl font-semibold tabular-nums text-rose-300">{occupiedStations}<ArrowUpRight size={14} className="text-rose-300/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-200" /></p>
            <p className="mt-1 text-[10px] text-rose-200/70">In use · view stations</p>
          </button>
          <button type="button" onClick={onShowStations} aria-label={`View stations, ${availabilityRate}% availability`} className="group rounded-xl border border-white/[0.07] bg-[#151518] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-violet-300/20 hover:bg-[#19181d] hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/50">
            <p className="text-[10px] font-medium text-slate-500">Availability</p>
            <p className="mt-2 flex items-center justify-between text-2xl font-semibold tabular-nums text-violet-200">{availabilityRate}%<ArrowUpRight size={14} className="text-violet-300/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fuchsia-100" /></p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-violet-400 transition-[width] duration-700" style={{ width: `${Math.min(100, Math.max(0, Number(availabilityRate) || 0))}%` }} />
            </div>
            <p className="mt-1.5 text-[10px] text-violet-100/60">Floor capacity · view stations</p>
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#141416] p-3.5">
          <div className="rounded-lg bg-violet-400/[0.08] p-2 text-violet-200">
            <MapPin size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Location</p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-200">
              {zoneInfo?.address || targetProfile?.address || 'Not set'}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#141416] p-3.5">
          <div className="rounded-lg bg-emerald-400/[0.07] p-2 text-emerald-300">
            <Phone size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Contact</p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-200">
              {zoneInfo?.owner_phone || targetProfile?.owner_phone || 'N/A'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
