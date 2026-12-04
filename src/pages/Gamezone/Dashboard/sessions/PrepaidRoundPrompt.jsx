import { Clock3, Loader2, Pause, SkipForward, SquareStop } from 'lucide-react';

export function PrepaidRoundPrompt({ prompt, busy = false, onChoose }) {
  if (!prompt) return null;

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prepaid-round-prompt-title"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#111114] shadow-2xl shadow-black/50">
        <div className="h-1 bg-gradient-to-r from-cyan-300 via-amber-300 to-rose-300" />
        <div className="p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/15 bg-amber-300/[0.08] text-amber-200">
            <Clock3 size={19} />
          </div>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200/80">Prepaid rounds complete</p>
          <h2 id="prepaid-round-prompt-title" className="mt-1 text-lg font-semibold tracking-tight text-white">
            Round {prompt.currentRound} of {prompt.prepaidRoundCount} has ended
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            This session is paused. Continue for another round, stop here, or end the session.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => onChoose('continue')}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00F0FF] px-3 py-2.5 text-xs font-semibold text-black transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : <SkipForward size={14} />}
              Continue
            </button>
            <button
              type="button"
              onClick={() => onChoose('stop')}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              <Pause size={14} /> Stop
            </button>
            <button
              type="button"
              onClick={() => onChoose('end')}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/[0.14] disabled:opacity-50"
            >
              <SquareStop size={14} /> End session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
