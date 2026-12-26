"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ReceiptItem {
  name: string;
  quantity?: number;
  /** Price of one */
  price: number;
}

export interface ReceiptPrinterLabels {
  total?: string;
  subtotal?: string;
  tax?: string;
  tip?: string;
  orderPrefix?: string;
  ready?: string;
  printing?: string;
  pullToTear?: string;
  thankYou?: string;
  printReceipt?: string;
  tearOff?: string;
  newReceipt?: string;
  none?: string;
}

export interface ReceiptPrinterProps {
  store?: string;
  address?: string;
  /** Printed as given */
  date?: string;
  orderNumber?: string;
  /** Right of the order number */
  table?: string;
  /** Last line, under the barcode */
  message?: string;
  items?: ReceiptItem[];
  /** 0.08 is 8% */
  taxRate?: number;
  /** Tip choices, 0.15 is 15%. Pass [] to hide tip buttons. */
  tips?: number[];
  defaultTip?: number;
  currency?: string;
  /** Custom money formatter (e.g. IDR Rupiah). Defaults to Intl en-US currency. */
  formatMoney?: (v: number) => string;
  /** Custom item-row formatter. Defaults to v.toFixed(2). */
  formatPlain?: (v: number) => string;
  /** Visual printer shell palette: "forest" (default) or "gnota" */
  theme?: "forest" | "gnota";
  /** Optional localized UI strings */
  labels?: ReceiptPrinterLabels;
  /** Print once as soon as the printer scrolls into view */
  autoPrint?: boolean;
  onPrint?: (total: number) => void;
  onTear?: () => void;
  className?: string;
}

const DEFAULT_ITEMS: ReceiptItem[] = [
  { name: "Flat white", quantity: 2, price: 4.5 },
  { name: "Fig & ricotta toast", price: 11 },
  { name: "Soft eggs, rye", price: 9.5 },
  { name: "Almond croissant", price: 4.75 },
];

type Phase = "idle" | "printing" | "printed" | "torn" | "leaving";

const TEAR = 74; // px of pulling before the paper gives
const HOLD = 0.24; // how much it follows until then
const REST = { y: 30, r: -2.2 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TEETH_DOWN =
  "conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg)";
const TEETH_UP =
  "conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg)";

/** The motor: one line, a breath, the next line. Longer breaths where the layout changes. */
const LINES = 21;
const feed = (() => {
  const at = [0];
  const times = [0];
  const weight = Array.from(
    { length: LINES },
    (_, i) => 1 + ((i * 7) % 5) * 0.13 + (i === 4 || i === 11 || i === 16 ? 0.9 : 0),
  );
  const sum = weight.reduce((a, b) => a + b, 0);
  let t = 0;
  weight.forEach((w, i) => {
    at.push((i + 1) / LINES, (i + 1) / LINES);
    times.push(
      (t + Math.min(0.62, w * 0.6)) / sum,
      i === LINES - 1 ? 1 : (t + w) / sum,
    );
    t += w;
  });
  return { at, times };
})();

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function ReceiptPrinter({
  store = "Corner & Fig",
  address = "18 Alder Street",
  date = "Sat 14 Mar 2026, 10:42",
  orderNumber = "0417",
  table = "Table 6",
  message = "Come back hungry",
  items = DEFAULT_ITEMS,
  taxRate = 0.08,
  tips = [0, 0.1, 0.15, 0.2],
  defaultTip = 0.15,
  currency = "USD",
  formatMoney,
  formatPlain,
  theme = "forest",
  labels,
  autoPrint = true,
  onPrint,
  onTear,
  className,
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.25 });
  const [phase, setPhase] = useState<Phase>("idle");
  const now = useRef<Phase>("idle");
  const [tip, setTip] = useState(tips.length > 0 ? defaultTip : 0);
  const go = (p: Phase) => {
    now.current = p;
    setPhase(p);
  };

  const L = {
    total: labels?.total ?? "Total",
    subtotal: labels?.subtotal ?? "Subtotal",
    tax: labels?.tax ?? "Tax",
    tip: labels?.tip ?? "Tip",
    orderPrefix: labels?.orderPrefix ?? "Order",
    ready: labels?.ready ?? "Ready",
    printing: labels?.printing ?? "Printing",
    pullToTear: labels?.pullToTear ?? "Pull to tear",
    thankYou: labels?.thankYou ?? "Thank you",
    printReceipt: labels?.printReceipt ?? "Print receipt",
    tearOff: labels?.tearOff ?? "Tear off",
    newReceipt: labels?.newReceipt ?? "New receipt",
    none: labels?.none ?? "None",
  };

  const money = useCallback(
    (v: number) =>
      formatMoney
        ? formatMoney(v)
        : new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
            v,
          ),
    [currency, formatMoney],
  );
  const plain = (v: number) => (formatPlain ? formatPlain(v) : v.toFixed(2));

  const seed = [...orderNumber].reduce(
    (h, c) => (h * 31 + c.charCodeAt(0)) % 9973,
    7,
  );
  const subtotal = items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const tipValue = Math.round(subtotal * tip * 100) / 100;
  const total = subtotal + tax + tipValue;

  const amount = useMotionValue(total);
  const amountText = useTransform(amount, (v) => money(v));
  useEffect(() => {
    if (reduce) {
      amount.set(total);
      return;
    }
    const a = animate(amount, total, {
      duration: 0.35,
      ease: [0.23, 1, 0.32, 1],
    });
    return () => a.stop();
  }, [total, amount, reduce]);

  /* ---- Paper ---- */
  const fed = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const fade = useMotionValue(1);
  const grip = useMotionValue(0);
  const paper = useTransform(
    [fed, x, y, r],
    ([f, dx, dy, deg]: number[]) =>
      `translate(${dx.toFixed(2)}px, calc(${((f - 1) * 100).toFixed(2)}% + ${dy.toFixed(2)}px)) rotate(${deg.toFixed(2)}deg)`,
  );

  const print = useCallback(() => {
    if (now.current !== "idle") return;
    onPrint?.(total);
    if (reduce) {
      fed.set(1);
      go("printed");
      return;
    }
    go("printing");
    animate(fed, feed.at, {
      duration: 2.3,
      times: feed.times,
      ease: "linear",
      onComplete: () => go("printed"),
    });
  }, [fed, onPrint, reduce, total]);

  const started = useRef(false);
  useEffect(() => {
    if (!autoPrint || !seen || started.current) return;
    const id = window.setTimeout(() => {
      started.current = true;
      print();
    }, 350);
    return () => window.clearTimeout(id);
  }, [autoPrint, seen, print]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce
      ? { duration: 0 }
      : { type: "spring" as const, duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };
  const tear = () => {
    go("torn");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([8, 14, 12]);
    }
    onTear?.();
  };
  const next = () => {
    go("leaving");
    const out = {
      duration: reduce ? 0.12 : 0.24,
      ease: [0.4, 0, 0.8, 0.6] as [number, number, number, number],
    };
    if (!reduce) animate(y, REST.y + 90, out);
    animate(fade, 0, {
      ...out,
      onComplete: () => {
        fed.set(0);
        x.set(0);
        y.set(0);
        r.set(0);
        fade.set(1);
        go("idle");
      },
    });
  };

  /* ---- Pull ---- */
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    bx: number;
    by: number;
    dx: number;
    dy: number;
    free: boolean;
    held: number;
  } | null>(null);
  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      const pull = d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD;
      y.set(pull);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, "change", follow);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (
      (phase !== "printed" && phase !== "torn") ||
      drag.current ||
      (e.pointerType === "mouse" && e.button !== 0)
    )
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      bx: x.get(),
      by: phase === "torn" ? y.get() : 0,
      dx: 0,
      dy: 0,
      free: phase === "torn",
      held: 0,
    };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(1);
      if (reduce) grip.set(0);
      else animate(grip, 0, { type: "spring", duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) return settle(x.getVelocity(), y.getVelocity());
    const s = { type: "spring" as const, duration: 0.4, bounce: 0.3 };
    animate(y, 0, s);
    animate(x, 0, s);
    animate(r, 0, s);
  };

  const action = {
    idle: L.printReceipt,
    printing: L.printing,
    printed: L.tearOff,
    torn: L.newReceipt,
    leaving: L.newReceipt,
  }[phase];
  const press = () => {
    if (phase === "idle") print();
    else if (phase === "printed") {
      tear();
      settle(0, 260);
    } else if (phase === "torn") next();
  };
  const status = {
    idle: L.ready,
    printing: L.printing,
    printed: L.pullToTear,
    torn: L.thankYou,
    leaving: L.ready,
  }[phase];
  const out = phase === "printed" || phase === "torn";
  const cut = phase === "torn" || phase === "leaving";
  const rule = "my-3 border-t border-dashed border-[#2a2926]/35";
  const line = "flex justify-between gap-4";
  const isGnota = theme === "gnota";

  return (
    <div
      ref={root}
      className={cn("relative w-full max-w-[356px] select-none pb-10", className)}
    >
      {/* ------------------------------ Printer ------------------------------ */}
      <motion.div
        className={cn(
          "relative rounded-[30px] p-4 pb-9",
          isGnota
            ? "bg-[linear-gradient(180deg,#286caf,#184c84_48%,#104470)] text-[#eef7fd] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),inset_0_-3px_6px_rgba(6,24,46,0.45),0_30px_44px_-24px_rgba(16,68,112,0.75)]"
            : "bg-[linear-gradient(180deg,#2f6b52,#1d4a38_46%,#143427)] text-[#eaf5ee] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),inset_0_-3px_6px_rgba(0,0,0,0.4),0_30px_44px_-24px_rgba(12,44,32,0.85)]",
        )}
        animate={{
          y: phase === "printing" && !reduce ? [0, 0.7, 0, 0.5, 0] : 0,
        }}
        transition={
          phase === "printing"
            ? { duration: 0.22, repeat: Infinity, ease: "linear" }
            : { duration: 0.1 }
        }
      >
        <div
          className={cn(
            "flex h-[74px] items-center justify-between rounded-[18px] px-4 shadow-[inset_0_2px_7px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.16)]",
            isGnota ? "bg-[#091c30]" : "bg-[#0c1712]",
          )}
        >
          <div className="min-w-0">
            <p
              className={cn(
                "text-[12px]",
                isGnota ? "text-[#90c8ef]" : "text-[#a9cdb8]",
              )}
            >
              {L.total}
            </p>
            <motion.p
              className={cn(
                "truncate text-[23px] font-semibold leading-8 tracking-[-0.03em] tabular-nums sm:text-[25px]",
                isGnota ? "text-[#dff0fa]" : "text-[#d6fbe4]",
              )}
            >
              {amountText}
            </motion.p>
          </div>
          <p
            role="status"
            className={cn(
              "flex shrink-0 items-center gap-2 text-[12.5px]",
              isGnota ? "text-[#90c8ef]" : "text-[#a9cdb8]",
            )}
          >
            {status}
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full transition-[background-color,box-shadow] duration-200",
                phase === "printing"
                  ? "animate-pulse bg-[#f8c040] shadow-[0_0_8px_#f8c040]"
                  : "bg-[#53e08d] shadow-[0_0_8px_#53e08d]",
              )}
            />
          </p>
        </div>

        {tips.length > 0 ? (
          <div className="mt-3 flex items-center gap-2">
            <div role="radiogroup" aria-label={L.tip} className="flex flex-1 gap-1.5">
              {tips.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tip === t}
                  aria-label={t ? `${Math.round(t * 100)}% ${L.tip}` : L.none}
                  disabled={phase !== "idle"}
                  onClick={() => setTip(t)}
                  className={cn(
                    "h-11 flex-1 rounded-[12px] text-[13px] font-semibold tabular-nums outline-none transition-[background-color,color,transform,box-shadow,opacity] duration-100 focus-visible:ring-2 focus-visible:ring-white enabled:active:translate-y-[2px]",
                    tip === t
                      ? isGnota
                        ? "translate-y-[1.5px] bg-[#0b2a4a] text-[#dff0fa] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.14)]"
                        : "translate-y-[1.5px] bg-[#0f2a1f] text-[#d6fbe4] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.14)] [text-shadow:0_0_10px_rgba(110,240,165,0.55)]"
                      : isGnota
                        ? "bg-[#2e74bd] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2.5px_0_#0b2a4a] enabled:active:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0.5px_0_#0b2a4a]"
                        : "bg-[#3b7a60] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2.5px_0_#0e271c] enabled:active:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0.5px_0_#0e271c]",
                    phase !== "idle" && tip !== t && "opacity-55",
                  )}
                >
                  {t ? `${Math.round(t * 100)}%` : L.none}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={press}
          aria-disabled={phase === "printing" || phase === "leaving"}
          className={cn(
            "relative mt-3 h-[50px] w-full overflow-hidden rounded-[15px] text-[15px] font-semibold tracking-[-0.015em] outline-none transition-[transform,box-shadow] duration-100 active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2",
            isGnota
              ? "bg-[linear-gradient(180deg,#ffdb7d,#f8c040)] text-[#104470] shadow-[inset_0_1px_0_#fff5d6,0_3px_0_#0a2846,0_10px_16px_-6px_rgba(6,24,46,0.5)] active:shadow-[inset_0_1px_0_#fff5d6,0_1px_0_#0a2846,0_4px_8px_-4px_rgba(6,24,46,0.5)] focus-visible:ring-offset-[#184c84]"
              : "bg-[linear-gradient(180deg,#fff8e8,#efe2c4)] text-[#1d3a2d] shadow-[inset_0_1px_0_#fff,0_3px_0_#0e271c,0_10px_16px_-6px_rgba(0,0,0,0.5)] active:shadow-[inset_0_1px_0_#fff,0_1px_0_#0e271c,0_4px_8px_-4px_rgba(0,0,0,0.5)] focus-visible:ring-offset-[#1d4a38]",
            phase === "printing" && "cursor-default",
          )}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={action}
              className={cn(
                "absolute inset-0 grid place-items-center",
                phase === "printing" && "opacity-70",
              )}
              initial={{ opacity: 0, y: reduce ? 0 : 10, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: reduce ? 0 : -10, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              {action}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Slot, with the stub that stays behind after tearing */}
        <div
          aria-hidden
          className="absolute inset-x-6 bottom-[13px] h-[11px] rounded-full bg-[#050b12] shadow-[inset_0_2px_4px_#000,0_1px_0_rgba(255,255,255,0.22)]"
        >
          {cut && (
            <span
              className="absolute inset-x-[15px] top-[5px] h-[8px] bg-[#e9e3d4]"
              style={{
                mask: `${TEETH_DOWN} 50%/9px 100%`,
                WebkitMask: `${TEETH_DOWN} 50%/9px 100%`,
              }}
            />
          )}
        </div>
      </motion.div>

      {/* ------------------------------- Paper ------------------------------- */}
      <div
        className="relative -mt-[19px] px-[34px]"
        style={{ clipPath: "inset(0 -80px -260px -80px)" }}
      >
        <motion.div
          role="group"
          aria-label={`Kwitansi dari ${store}`}
          aria-hidden={!out}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ transform: paper, opacity: fade, transformOrigin: "50% 0%" }}
          className={cn(
            "will-change-transform",
            out && "cursor-grab active:cursor-grabbing",
            phase === "printed" ? "touch-none" : "touch-pan-y",
          )}
        >
          <div className="[filter:drop-shadow(0_1px_1px_rgba(16,44,72,0.2))_drop-shadow(0_16px_18px_rgba(16,44,72,0.18))]">
            {!cut && (
              <span
                aria-hidden
                className="absolute inset-x-0 -top-12 h-[49px] bg-[#f3eee2]"
              />
            )}
            <div
              className="relative bg-[linear-gradient(180deg,#f3eee2,#fffdf8_40%,#f7f3e8)] px-5 pb-8 pt-7 font-mono text-[11.5px] leading-[19px] text-[#1c2a38]"
              style={
                cut
                  ? {
                      mask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                      WebkitMask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                    }
                  : {
                      mask: `${TEETH_DOWN} 50%/9px 100%`,
                      WebkitMask: `${TEETH_DOWN} 50%/9px 100%`,
                    }
              }
            >
              <p className="text-center font-heading text-[18px] font-bold leading-6 tracking-[-0.02em] text-[#104470]">
                {store}
              </p>
              <p className="mt-0.5 text-center text-[11px] text-[#455a6e]">
                {address}
              </p>
              <div className={rule} />
              <p className={line}>
                <span className="truncate">
                  {L.orderPrefix} {orderNumber}
                </span>
                <span className="shrink-0">{table}</span>
              </p>
              <p>{date}</p>
              <div className={rule} />
              {items.map((i) => (
                <p key={i.name} className={line}>
                  <span className="truncate">
                    {i.quantity && i.quantity > 1 ? `${i.quantity} ` : ""}
                    {i.name}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {plain(i.price * (i.quantity ?? 1))}
                  </span>
                </p>
              ))}
              <div className={rule} />
              <p className={line}>
                <span>{L.subtotal}</span>
                <span className="tabular-nums">{plain(subtotal)}</span>
              </p>
              {taxRate > 0 ? (
                <p className={line}>
                  <span>
                    {L.tax} {+(taxRate * 100).toFixed(2)}%
                  </span>
                  <span className="tabular-nums">{plain(tax)}</span>
                </p>
              ) : null}
              {tip > 0 ? (
                <p className={line}>
                  <span>
                    {L.tip} {Math.round(tip * 100)}%
                  </span>
                  <span className="tabular-nums">{plain(tipValue)}</span>
                </p>
              ) : null}
              <p
                className={cn(
                  line,
                  "mt-1.5 text-[15.5px] font-bold leading-6 text-[#104470]",
                )}
              >
                <span>{L.total}</span>
                <span className="tabular-nums tracking-[-0.02em]">
                  {money(total)}
                </span>
              </p>
              <svg
                viewBox="0 0 220 34"
                preserveAspectRatio="none"
                className="mt-4 h-[34px] w-full"
                aria-hidden
              >
                {Array.from({ length: 55 }, (_, i) => (
                  <rect
                    key={i}
                    x={i * 4}
                    width={
                      [1.3, 2.6, 1.3, 3.2, 0, 2][
                        (i * 13 + seed + ((i * i) % 7)) % 6
                      ]
                    }
                    height={34}
                    fill="#104470"
                  />
                ))}
              </svg>
              <p className="mt-2 text-center text-[11px] text-[#455a6e]">
                {message}
              </p>
            </div>
          </div>
        </motion.div>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-[34px] top-0 h-[18px] bg-[linear-gradient(180deg,rgba(16,44,72,0.38),rgba(16,44,72,0))] transition-opacity duration-150",
            (phase === "idle" || cut) && "opacity-0",
          )}
        />
      </div>
    </div>
  );
}

export default ReceiptPrinter;
