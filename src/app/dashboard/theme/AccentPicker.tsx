"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Paintbrush, RotateCcw, X } from "lucide-react";
import { accentFromHex, type Accent, type Theme } from "@/lib/themes";
import { cx } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const RECENT_KEY = "ac-recent-colors";
const MAX_RECENT = 8;

function loadRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]").slice(0, MAX_RECENT); }
  catch { return []; }
}

function saveRecent(hex: string) {
  try {
    const list = loadRecent().filter((c) => c !== hex);
    list.unshift(hex);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  } catch { /* noop */ }
}

const QUICK_COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308",
  "#84cc16", "#22c55e", "#14b8a6", "#06b6d4",
  "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7",
  "#d946ef", "#ec4899", "#f43f5e", "#78716c",
  "#334155", "#0a0a0a",
];

type Props = {
  theme: Theme;
  accent: Accent;
  customHex: string | null;
  onSelectPreset: (id: string) => void;
  onSelectCustom: (hex: string) => void;
  onReset: () => void;
};

export function AccentPicker({ theme, accent, customHex, onSelectPreset, onSelectCustom, onReset }: Props) {
  const [hex, setHex] = useState(customHex ?? accent.primary);
  const [inputValue, setInputValue] = useState(hex);
  const [recent, setRecent] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragging = useRef(false);

  useEffect(() => { setRecent(loadRecent()); }, []);

  const isCustom = customHex !== null;

  const applyColor = useCallback((color: string) => {
    const clean = color.startsWith("#") ? color : `#${color}`;
    if (!/^#[0-9a-fA-F]{6}$/.test(clean)) return;
    setHex(clean);
    setInputValue(clean);
    saveRecent(clean);
    setRecent(loadRecent());
    onSelectCustom(clean);
  }, [onSelectCustom]);

  const drawGradient = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    const hGrad = ctx.createLinearGradient(0, 0, w, 0);
    hGrad.addColorStop(0, "#ff0000");
    hGrad.addColorStop(1 / 6, "#ffff00");
    hGrad.addColorStop(2 / 6, "#00ff00");
    hGrad.addColorStop(3 / 6, "#00ffff");
    hGrad.addColorStop(4 / 6, "#0000ff");
    hGrad.addColorStop(5 / 6, "#ff00ff");
    hGrad.addColorStop(1, "#ff0000");
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, w, h);
    const wGrad = ctx.createLinearGradient(0, 0, 0, h);
    wGrad.addColorStop(0, "rgba(255,255,255,1)");
    wGrad.addColorStop(0.5, "rgba(255,255,255,0)");
    wGrad.addColorStop(0.5, "rgba(0,0,0,0)");
    wGrad.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, 0, w, h);
  }, []);

  useEffect(() => {
    if (canvasRef.current) drawGradient(canvasRef.current);
  }, [drawGradient, open]);

  const pickFromCanvas = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const x = Math.max(0, Math.min(canvas.width - 1, (clientX - rect.left) * (canvas.width / rect.width)));
    const y = Math.max(0, Math.min(canvas.height - 1, (clientY - rect.top) * (canvas.height / rect.height)));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const picked = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    applyColor(picked);
  }, [applyColor]);

  const handleInputChange = (val: string) => {
    setInputValue(val);
    const clean = val.startsWith("#") ? val : `#${val}`;
    if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
      setHex(clean);
    }
  };

  const commitInput = () => {
    const clean = inputValue.startsWith("#") ? inputValue : `#${inputValue}`;
    if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
      applyColor(clean);
    } else {
      setInputValue(hex);
    }
  };

  return (
    <div className="rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <Paintbrush className="h-4 w-4 text-slate-400" />
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Accent Colour</span>
        {isCustom && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      <div className="p-4 space-y-3">
        {/* Preset accents */}
        <div className="grid grid-cols-1 gap-2">
          {theme.accents.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={!isCustom && a.id === accent.id}
              onClick={() => { onSelectPreset(a.id); setHex(a.primary); setInputValue(a.primary); }}
              className={cx(
                "flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition-all",
                !isCustom && a.id === accent.id
                  ? "border-slate-900 bg-slate-50 dark:border-slate-100 dark:bg-slate-800"
                  : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800",
              )}
            >
              <span
                className="h-8 w-8 shrink-0 rounded-lg shadow-sm ring-1 ring-black/10"
                style={{
                  background: theme.dark
                    ? `linear-gradient(135deg, ${theme.colors.bg} 50%, ${a.primary} 50%)`
                    : a.primary,
                }}
              />
              <span className="flex-1 text-left text-slate-800 dark:text-slate-200">{a.name}</span>
              {!isCustom && a.id === accent.id && (
                <Check className="h-4 w-4 text-slate-900 dark:text-slate-100" />
              )}
            </button>
          ))}
        </div>

        {/* Custom colour row */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              className={cx(
                "flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition-all flex-1",
                isCustom
                  ? "border-slate-900 bg-slate-50 dark:border-slate-100 dark:bg-slate-800"
                  : "border-dashed border-slate-300 hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-500",
              )}
            >
              <span
                className="h-7 w-7 shrink-0 rounded-md ring-1 ring-black/10"
                style={{ background: isCustom ? customHex! : hex }}
              />
              <span className="text-slate-700 dark:text-slate-300">
                {isCustom ? "Custom" : "Pick a colour…"}
              </span>
              {isCustom && <Check className="ml-auto h-4 w-4 text-slate-900 dark:text-slate-100" />}
            </PopoverTrigger>
            <PopoverContent side="top" align="start" className="w-72 p-3">
              {/* Colour canvas */}
              <canvas
                ref={canvasRef}
                width={240}
                height={120}
                className="w-full cursor-crosshair rounded-md"
                style={{ imageRendering: "pixelated" }}
                onMouseDown={(e) => { dragging.current = true; pickFromCanvas(e); }}
                onMouseMove={(e) => { if (dragging.current) pickFromCanvas(e); }}
                onMouseUp={() => { dragging.current = false; }}
                onMouseLeave={() => { dragging.current = false; }}
                onTouchStart={(e) => { e.preventDefault(); pickFromCanvas(e); }}
                onTouchMove={(e) => { e.preventDefault(); pickFromCanvas(e); }}
              />

              {/* HEX input */}
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="h-8 w-8 shrink-0 rounded-md ring-1 ring-black/10"
                  style={{ background: hex }}
                />
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">#</span>
                  <input
                    type="text"
                    value={inputValue.replace(/^#/, "")}
                    onChange={(e) => handleInputChange(`#${e.target.value}`)}
                    onBlur={commitInput}
                    onKeyDown={(e) => { if (e.key === "Enter") commitInput(); }}
                    maxLength={6}
                    className="w-full rounded-md border border-slate-200 bg-white py-1.5 pr-2 pl-7 text-sm font-mono uppercase tracking-wider text-slate-900 outline-none focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
                    placeholder="ea580c"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyColor(hex)}
                  className="shrink-0"
                >
                  Apply
                </Button>
              </div>

              {/* Quick colours */}
              <div className="mt-3">
                <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">Quick pick</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => applyColor(c)}
                      className={cx(
                        "h-6 w-6 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
                        hex === c && "ring-2 ring-offset-1 ring-slate-800",
                      )}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Recent colours */}
              {recent.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">Recent</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recent.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => applyColor(c)}
                        className={cx(
                          "h-6 w-6 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
                          hex === c && "ring-2 ring-offset-1 ring-slate-800",
                        )}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
