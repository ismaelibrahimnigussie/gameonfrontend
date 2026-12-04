import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gamepad2,
  LayoutDashboard,
  Layers3,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';

const allNavigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { id: 'games', label: 'Games', icon: Layers3, group: 'Workspace' },
  { id: 'stations', label: 'Stations', icon: Gamepad2, group: 'Workspace' },
  { id: 'sessions', label: 'Sessions', icon: Clock3, group: 'Workspace' },
  { id: 'profile', label: 'Profile', icon: UserRound, group: 'Account' },
  { id: 'roles', label: 'Roles', icon: ShieldCheck, group: 'Account' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Account' },
];

const restrictedTabs = ['stations', 'sessions', 'profile'];

export default function Sidebar({
  activeTab,
  onTabChange,
  onLogout,
  zoneInfo,
  targetProfile,
  isVerified,
  canManageRoles,
  gamerMode = false,
  staffMode = false,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleShortcut = (event) => {
      const target = event.target;
      const isTyping = target instanceof HTMLElement
        && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

      if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey && !isTyping) {
        if (!window.matchMedia('(min-width: 1024px)').matches) return;
        event.preventDefault();
        setCollapsed(false);
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }

      if (event.key === 'Escape' && search) {
        setSearch('');
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [search]);

  const navigation = allNavigation.filter((tab) => {
    if ((gamerMode || staffMode) && !restrictedTabs.includes(tab.id)) return false;
    if (tab.id === 'roles' && !canManageRoles) return false;
    return true;
  });
  const term = search.trim().toLowerCase();
  const filteredNavigation = term
    ? navigation.filter((tab) => tab.label.toLowerCase().includes(term))
    : navigation;
  const displayName = zoneInfo?.name
    || targetProfile?.name
    || zoneInfo?.owner_name
    || targetProfile?.owner_name
    || 'Lounge Admin';
  const zoneName = zoneInfo?.zone_name || targetProfile?.zone_name || 'My Game Zone';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const navigationContent = (
    <div className="flex-1 overflow-y-auto px-3 py-4">
      {!collapsed && (
        <label className="mb-5 flex h-10 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0d0d0f] px-3 text-slate-500 shadow-inner shadow-black/20 transition focus-within:border-violet-300/35 focus-within:bg-violet-400/[0.035] focus-within:text-violet-200">
          <Search size={15} className="shrink-0" />
          <input
            ref={searchInputRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find a page..."
            aria-label="Search dashboard pages"
            aria-keyshortcuts="/"
            className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
          />
          {search ? (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear page search" className="rounded p-0.5 text-slate-500 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60">
              <X size={13} />
            </button>
          ) : (
            <kbd className="rounded-md border border-white/[0.09] bg-white/[0.035] px-1.5 py-0.5 font-mono text-[9px] text-slate-500">/</kbd>
          )}
        </label>
      )}

      {['Workspace', 'Account'].map((group) => {
        const groupTabs = filteredNavigation.filter((tab) => tab.group === group);
        if (!groupTabs.length) return null;
        return (
          <div key={group} className="mb-6">
            {!collapsed && (
              <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {group}
              </p>
            )}
            <div className="space-y-1">
              {groupTabs.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    aria-current={selected ? 'page' : undefined}
                    aria-label={collapsed ? tab.label : undefined}
                    title={collapsed ? tab.label : undefined}
                    className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left text-xs font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 ${
                      collapsed ? 'justify-center px-0' : ''
                    } ${
                      selected
                        ? 'bg-violet-400/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(167,139,250,0.14)]'
                        : 'text-slate-400 hover:bg-white/[0.045] hover:text-slate-100'
                    }`}
                  >
                    {selected && <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-violet-300 shadow-[0_0_10px_rgba(167,139,250,0.45)]" />}
                    <Icon size={17} className={`shrink-0 transition-colors ${selected ? 'text-violet-300' : 'text-slate-500 group-hover:text-slate-300'}`} />
                    {!collapsed && <span className="truncate">{tab.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {search && filteredNavigation.length === 0 && (
        <p className="px-3 py-2 text-xs text-slate-500">No pages found. Try another search.</p>
      )}
    </div>
  );

  return (
    <>
      <aside aria-label="GameZone workspace navigation" className={`relative z-30 hidden h-screen shrink-0 flex-col border-r border-white/[0.07] bg-[#111113] transition-[width] duration-200 lg:sticky lg:top-0 lg:flex ${collapsed ? 'lg:w-[76px]' : 'lg:w-[252px]'}`}>
        <div className={`flex h-[68px] shrink-0 items-center border-b border-white/[0.07] ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
          <button type="button" onClick={() => onTabChange('overview')} className="flex min-w-0 items-center gap-3 text-left" aria-label="Go to overview">
            <img src="/logo.png" alt="" className="h-9 w-9 shrink-0 rounded-xl bg-white/[0.06] object-cover" />
            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold tracking-tight text-white">GAME<span className="text-violet-300">ON</span></span>
                <span className="block truncate text-[10px] text-slate-500">Lounge workspace</span>
              </span>
            )}
          </button>
          {!collapsed && (
            <button type="button" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" title="Collapse sidebar" className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white/5 hover:text-slate-200">
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="mx-3 mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-3 shadow-sm shadow-black/20">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-300/10 bg-violet-400/[0.09] text-xs font-bold text-violet-100">
              {initials || 'G'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-200">{zoneName}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-500">{displayName}</p>
            </div>
            <span title={isVerified ? 'Verified' : 'Verification pending'} className={`h-2 w-2 shrink-0 rounded-full ring-4 ${isVerified ? 'bg-emerald-400 ring-emerald-400/[0.08]' : 'bg-amber-400 ring-amber-400/[0.08]'}`} />
          </div>
        )}

        {collapsed ? (
          <div className="flex justify-center px-2 pt-4">
            <button type="button" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" title="Expand sidebar" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-white">
              <ChevronRight size={17} />
            </button>
          </div>
        ) : null}

        {navigationContent}

        <div className="shrink-0 border-t border-white/[0.07] bg-black/[0.08] p-3">
          {!collapsed && (
            <button type="button" onClick={() => onTabChange('profile')} aria-label={`Open profile for ${displayName}`} className="mb-2 flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-violet-400/20 to-indigo-400/10 text-[11px] font-bold text-violet-100">
                {initials || 'G'}
              </div>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-slate-200">{displayName}</span>
                <span className="block truncate text-[10px] text-slate-500">{isVerified ? 'Verified account' : 'Verification pending'}</span>
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            aria-label={collapsed ? 'Disconnect' : undefined}
            title={collapsed ? 'Disconnect' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2.5 text-xs font-medium text-slate-500 transition hover:border-rose-400/10 hover:bg-rose-400/[0.06] hover:text-rose-300 ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Disconnect</span>}
          </button>
        </div>
      </aside>

      <nav aria-label="GameZone workspace navigation" className="fixed bottom-0 left-0 right-0 z-40 flex items-stretch gap-1 overflow-x-auto border-t border-white/[0.08] bg-[#101012]/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl lg:hidden">
        {navigation.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={selected ? 'page' : undefined}
              title={tab.label}
              className={`relative flex min-w-[62px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[9px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 ${
                selected ? 'bg-violet-400/[0.11] text-violet-100' : 'text-slate-500 hover:bg-white/[0.035] hover:text-slate-200'
              }`}
            >
              {selected && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-violet-300 shadow-[0_0_9px_rgba(167,139,250,0.45)]" />}
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onLogout}
          aria-label="Disconnect"
          className="flex min-w-[58px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[9px] font-medium text-slate-500 transition hover:bg-rose-400/[0.06] hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
        >
          <LogOut size={18} />
          <span>Exit</span>
        </button>
      </nav>
    </>
  );
}
