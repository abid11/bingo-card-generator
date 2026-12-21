interface AdPlaceholderProps {
  slotLabel?: string;
}

export function AdPlaceholder({ slotLabel = 'Advertisement' }: AdPlaceholderProps) {
  return (
    <aside
      aria-label={slotLabel}
      className="no-print mx-auto my-10 w-full max-w-4xl rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-6 text-center"
    >
      <div className="text-[11px] font-medium tracking-wide text-slate-500">
        {slotLabel}
      </div>
      <div className="mt-2 h-16 flex items-center justify-center rounded-lg bg-white/70 border border-slate-200/70 text-xs text-slate-400">
        Reserved ad space
      </div>
    </aside>
  );
}
