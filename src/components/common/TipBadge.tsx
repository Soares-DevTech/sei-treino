import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, BookOpen, Lightbulb, X } from 'lucide-react';
import { SEI_TIPS } from '../../data/tips';

interface TipBadgeProps {
  tipId: string;
  enabled: boolean;
  darkBg?: boolean;
  size?: number;
  className?: string;
}

export const TipBadge: React.FC<TipBadgeProps> = ({
  tipId,
  enabled,
  darkBg = false,
  size = 14,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean }>({
    top: 0,
    left: 0,
    placeAbove: false,
  });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const tip = SEI_TIPS[tipId];

  const updatePosition = () => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const popWidth = 310;
    const popHeight = 200;
    let left = rect.left + rect.width / 2 - popWidth / 2;
    if (left < 12) left = 12;
    if (left + popWidth > window.innerWidth - 12) {
      left = window.innerWidth - popWidth - 12;
    }
    const placeAbove = rect.bottom + popHeight > window.innerHeight - 16 && rect.top > popHeight;
    const top = placeAbove ? rect.top - 8 : rect.bottom + 8;
    setCoords({ top, left, placeAbove });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const onDocClick = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };
    const onScroll = () => updatePosition();
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  if (!enabled || !tip) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={`Dica: ${tip.nome}`}
        onMouseEnter={() => {
          if (!pinned) {
            updatePosition();
            setOpen(true);
          }
        }}
        onMouseLeave={() => {
          if (!pinned) setOpen(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          updatePosition();
          setPinned((p) => {
            const next = !p;
            setOpen(next);
            return next;
          });
        }}
        className={`inline-flex items-center justify-center rounded-full transition-transform hover:scale-110 focus:outline-none ${
          darkBg
            ? 'text-amber-300 hover:text-amber-200 bg-white/10'
            : 'text-sky-700 hover:text-sky-900 bg-sky-100/80 hover:bg-sky-200'
        } p-0.5 ${className}`}
      >
        <HelpCircle size={size} />
      </button>

      {open &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              transform: coords.placeAbove ? 'translateY(-100%)' : 'none',
              width: 310,
              zIndex: 9999,
            }}
            onMouseDown={(e) => e.stopPropagation()}
            className="rounded-lg border border-sky-200 bg-white shadow-2xl text-slate-800 p-3 text-xs leading-relaxed animate-fadeIn"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
              <div className="flex items-center gap-1.5 font-bold text-sei-petrol text-[13px]">
                <BookOpen size={14} className="shrink-0 text-sky-600" />
                <span>{tip.nome}</span>
              </div>
              {pinned && (
                <button
                  type="button"
                  onClick={() => {
                    setPinned(false);
                    setOpen(false);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <span className="font-semibold text-slate-700 block">Para que serve (Manual SEI 4.0+):</span>
                <p className="text-slate-600">{tip.paraQueServe}</p>
              </div>
              <div className="rounded bg-amber-50 border border-amber-200 p-2">
                <span className="font-semibold text-amber-900 flex items-center gap-1 mb-0.5">
                  <Lightbulb size={12} className="text-amber-600 shrink-0" />
                  Regra prática do manual:
                </span>
                <p className="text-amber-900/90">{tip.regraPratica}</p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
