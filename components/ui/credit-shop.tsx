"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Credit Shop — ink-and-paper fulfilment checkout, themed to the GN-OTA
   brand palette (#104470 ink, #286caf primary blue, #5fb2e4 sky, #f8c040
   gold, #eff7fc & #ffffff paper).

   R-07 rolls to the rack, Q-1 scans the shelf, R-07 packs the crate at the
   bench, the terminal authorises payment (`onPay`), D-2 walks the parcel
   out to the destination workspace/program, and signing the slip triggers
   delivery confirmation (`onDelivered`) and balance count-up.
   ────────────────────────────────────────────────────────────────────────── */

export type CreditPack = {
  id: string;
  name: string;
  credits: number;
  price: number;
  tag?: string;
  color?: string;
};

export type SavedCard = {
  id: string;
  brand: string;
  last4: string;
  exp: string;
};

export type CreditShopCopy = {
  depotTitle?: string;
  bayCode?: string;
  figureCaption?: string;
  rackTitle?: string;
  benchLabel?: string;
  exitLabel?: string;
  balancePrefix?: string;
  balanceUnit?: string;
  slipTitle?: string;
  idleHeading?: string;
  idleSubtitle?: string;
  placeOrderLabel?: string;
  workingLabel?: string;
  checkoutHeading?: string;
  courierFeeLabel?: string;
  courierFeeValue?: string;
  payWithLabel?: string;
  payNowLabel?: string;
  authorisingLabel?: string;
  cancelLabel?: string;
  paidHeading?: string;
  courierSectionLabel?: string;
  courierEnRoute?: string;
  courierLoading?: string;
  signHeading?: string;
  signSubtitle?: string;
  signPadCaption?: string;
  clearLabel?: string;
  acceptLabel?: string;
  deliveredHeading?: string;
  deliveredSubtitle?: string;
  deliveredStamp?: string;
  balanceCardLabel?: string;
  newOrderLabel?: string;
  signBubble?: string;
  stepLabels?: [string, string, string, string, string];
};

export type CreditShopProps = {
  packs?: CreditPack[];
  cards?: SavedCard[];
  initialPackId?: string;
  initialCardId?: string;
  /** Automatically launch the robot picking/packing flow on mount. */
  autoStart?: boolean;
  balance?: number;
  currency?: string;
  unit?: string;
  workspace?: string;
  /** Custom formatter for prices (e.g. IDR formatRupiah). */
  formatPrice?: (price: number) => string;
  /** Custom formatter for credit/amount values on rack & receipts. */
  formatAmount?: (amount: number) => string;
  /** Localized copy overrides. */
  copy?: CreditShopCopy;
  /** Called when the user pays. Return a promise to make the terminal wait for it. */
  onPay?: (pack: CreditPack, card: SavedCard) => Promise<void> | void;
  /** Called after delivery is signed for, with the signature as a PNG data URL. */
  onDelivered?: (pack: CreditPack, signature: string) => void;
  /** Called when user clicks cancel or new order. */
  onCancel?: () => void;
  speed?: number;
  watermark?: boolean;
  watermarkHref?: string;
  className?: string;
  style?: React.CSSProperties;
};

export const DEMO_PACKS: CreditPack[] = [
  { id: "starter", name: "Paket Buku", credits: 100_000, price: 100_000, color: "#5fb2e4" },
  { id: "pro", name: "Beasiswa Bulanan", credits: 250_000, price: 250_000, tag: "Populer", color: "#f8c040" },
  { id: "scale", name: "Dukungan Kelas", credits: 500_000, price: 500_000, tag: "Dampak Besar", color: "#286caf" },
];

export const DEMO_CARDS: SavedCard[] = [
  { id: "c1", brand: "Transfer BSI", last4: "6890", exp: "Resmi" },
  { id: "c2", brand: "Transfer Mandiri", last4: "1234", exp: "Resmi" },
];

type Phase =
  | "idle"
  | "checking"
  | "instock"
  | "packing"
  | "ready"
  | "paying"
  | "approved"
  | "shipping"
  | "arrived"
  | "delivered";

const ORDER: Phase[] = [
  "idle",
  "checking",
  "instock",
  "packing",
  "ready",
  "paying",
  "approved",
  "shipping",
  "arrived",
  "delivered",
];

const at = (p: Phase, q: Phase) => ORDER.indexOf(p) >= ORDER.indexOf(q);

const DEFAULT_STEPS: { id: string; label: string; from: Phase; done: Phase }[] = [
  { id: "inv", label: "Stock", from: "checking", done: "instock" },
  { id: "pack", label: "Pack", from: "packing", done: "ready" },
  { id: "pay", label: "Pay", from: "paying", done: "approved" },
  { id: "ship", label: "Ship", from: "shipping", done: "arrived" },
  { id: "sign", label: "Sign", from: "arrived", done: "delivered" },
];

const shortNum = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}JT`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
};

/* ── robots ────────────────────────────────────────────────────────────── */

type Face = "idle" | "scan" | "focus" | "joy" | "wait";

/** R-07 — picker. Origin at floor centre. Arm shoulder at (34,-112). */
function Picker({
  arm,
  hold,
  holdColor,
  face,
  flip,
}: {
  arm: number;
  hold: boolean;
  holdColor: string;
  face: Face;
  flip: boolean;
}) {
  return (
    <g>
      <ellipse cx="0" cy="2" rx="36" ry="4" fill="var(--ink)" opacity=".12" />
      {/* treads */}
      <rect x="-34" y="-20" width="68" height="20" rx="10" fill="var(--ink)" />
      {[-21, 0, 21].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-10" r="6.5" fill="var(--paper2)" />
          <circle cx={x} cy="-10" r="2" fill="var(--ink)" />
        </g>
      ))}
      {/* mast */}
      <rect x="-7" y="-62" width="14" height="44" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2" />
      {[-52, -42, -32].map((y) => (
        <line key={y} x1="-7" y1={y} x2="7" y2={y} stroke="var(--ink)" strokeWidth="1.2" />
      ))}
      {/* torso */}
      <rect x="-36" y="-134" width="72" height="74" rx="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
      <rect x="-36" y="-80" width="72" height="9" fill="var(--or)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="-24" y="-124" width="22" height="16" rx="3" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={8 + k * 8} cy="-116" r="2.4" fill={k === 0 ? "var(--yl)" : "var(--ink)"} />
      ))}
      <g
        style={{
          transformBox: "fill-box",
          transformOrigin: "50% 50%",
          transform: flip ? "scaleX(-1)" : undefined,
        }}
      >
        <text
          x="0"
          y="-91"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fontFamily="var(--mono)"
          fill="var(--ink)"
          letterSpacing="1"
        >
          R-07
        </text>
      </g>
      {/* neck + head */}
      <rect x="-8" y="-144" width="16" height="12" fill="var(--ink)" />
      <rect x="-30" y="-188" width="60" height="46" rx="12" fill="var(--ink)" />
      <rect x="-23" y="-181" width="46" height="32" rx="7" fill="var(--scr)" />
      {face === "scan" && (
        <rect
          x="-19"
          y="-168"
          width="38"
          height="4"
          rx="2"
          fill="var(--scr-ink)"
          style={{ animation: "cs-scan .7s ease-in-out infinite alternate" }}
        />
      )}
      {face === "idle" && (
        <g style={{ animation: "cs-blink 4s infinite", transformBox: "fill-box", transformOrigin: "50% 50%" }}>
          <rect x="-14" y="-174" width="7" height="12" rx="3.5" fill="var(--scr-ink)" />
          <rect x="7" y="-174" width="7" height="12" rx="3.5" fill="var(--scr-ink)" />
        </g>
      )}
      {face === "focus" && (
        <>
          <rect x="-15" y="-168" width="10" height="4" rx="2" fill="var(--scr-ink)" />
          <rect x="5" y="-171" width="10" height="9" rx="4.5" fill="var(--scr-ink)" />
        </>
      )}
      {face === "wait" &&
        [-10, 0, 10].map((x, k) => (
          <circle
            key={x}
            cx={x}
            cy="-165"
            r="2.6"
            fill="var(--scr-ink)"
            style={{ animation: `cs-dot 1s ${k * 0.15}s infinite` }}
          />
        ))}
      {face === "joy" && (
        <>
          <path
            d="M-16 -163 l5 -6 l5 6"
            fill="none"
            stroke="var(--scr-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 -163 l5 -6 l5 6"
            fill="none"
            stroke="var(--scr-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {/* antenna */}
      <line x1="10" y1="-188" x2="18" y2="-204" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <circle
        cx="18"
        cy="-206"
        r="4.5"
        fill="var(--yl)"
        stroke="var(--ink)"
        strokeWidth="1.6"
        style={{ animation: "cs-pulse 1.4s infinite" }}
      />
      {/* arm */}
      <g transform="translate(34 -112)">
        <g style={{ transform: `rotate(${arm}deg)`, transition: "transform .7s cubic-bezier(.5,0,.25,1)" }}>
          <rect x="-2" y="-7" width="54" height="14" rx="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
          <rect x="48" y="-5" width="42" height="10" rx="5" fill="var(--ink)" />
          <circle cx="0" cy="0" r="7" fill="var(--or)" stroke="var(--ink)" strokeWidth="2" />
          <circle cx="50" cy="0" r="6" fill="var(--tl)" stroke="var(--ink)" strokeWidth="2" />
          <path
            d={hold ? "M90 -9 L100 -9 L100 -4 M90 9 L100 9 L100 4" : "M90 -6 L100 -12 M90 6 L100 12"}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {hold && (
            <g transform="translate(106 0)">
              <g style={{ transform: `rotate(${-arm}deg)` }}>
                <rect x="-15" y="-12" width="30" height="24" rx="3" fill={holdColor} stroke="var(--ink)" strokeWidth="2" />
                <rect x="-8" y="-4" width="16" height="8" rx="1.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** D-2 — courier walker. Origin at floor centre. Tray at y=-46. */
function Courier({ walking, flag }: { walking: boolean; flag: boolean }) {
  const legs = [
    [-16, 0],
    [-6, 0.5],
    [6, 0],
    [16, 0.5],
  ];
  return (
    <g>
      <ellipse cx="0" cy="2" rx="26" ry="3.5" fill="var(--ink)" opacity=".12" />
      {legs.map(([x, d], k) => (
        <g key={k} transform={`translate(${x} -26)`}>
          <g
            style={{
              transformBox: "view-box",
              animation: walking ? `cs-leg .34s ${d * 0.34}s ease-in-out infinite alternate` : undefined,
            }}
          >
            <path
              d={`M0 0 L${x < 0 ? -5 : 5} 13 L${x < 0 ? -2 : 2} 26`}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2.6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <rect x={x < 0 ? -6 : -2} y="24" width="8" height="3" rx="1.5" fill="var(--ink)" />
          </g>
        </g>
      ))}
      <g style={{ animation: walking ? "cs-bob .34s ease-in-out infinite alternate" : undefined }}>
        <rect x="-26" y="-46" width="52" height="22" rx="11" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
        <rect x="-26" y="-36" width="52" height="5" fill="var(--tl)" stroke="var(--ink)" strokeWidth="1.6" />
        <circle cx="16" cy="-35" r="8" fill="var(--ink)" />
        <circle cx="17.5" cy="-35" r="3.6" fill="var(--yl)" />
        <circle cx="19" cy="-36.5" r="1.2" fill="#ffffff" />
        <text x="-10" y="-39" fontSize="6.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)" textAnchor="middle">
          D-2
        </text>
        <line x1="-20" y1="-46" x2="-24" y2="-62" stroke="var(--ink)" strokeWidth="2" />
        {flag && (
          <path
            d="M-24 -62 L-12 -58 L-24 -54 Z"
            fill="var(--yl)"
            stroke="var(--ink)"
            strokeWidth="1.4"
            style={{
              animation: "cs-flag .5s ease-in-out infinite alternate",
              transformBox: "fill-box",
              transformOrigin: "0% 50%",
            }}
          />
        )}
      </g>
    </g>
  );
}

/** Q-1 — inspection drone. */
function Drone({ beam }: { beam: number }) {
  return (
    <g>
      {beam > 0 && <polygon points={`-8,8 8,8 ${30},${beam} ${-30},${beam}`} fill="var(--tl)" opacity=".22" />}
      {beam > 0 && <line x1="-30" y1={beam} x2="30" y2={beam} stroke="var(--or)" strokeWidth="2" strokeDasharray="3 3" />}
      <g style={{ animation: "cs-hover 1.8s ease-in-out infinite" }}>
        <line x1="-22" y1="-8" x2="22" y2="-8" stroke="var(--ink)" strokeWidth="2.2" />
        {[-22, 22].map((x) => (
          <g key={x} transform={`translate(${x} -11)`}>
            <rect
              x="-11"
              y="-1.5"
              width="22"
              height="3"
              rx="1.5"
              fill="var(--ink)"
              style={{
                animation: "cs-rotor .12s linear infinite alternate",
                transformBox: "fill-box",
                transformOrigin: "50% 50%",
              }}
            />
          </g>
        ))}
        <rect x="-13" y="-8" width="26" height="16" rx="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
        <circle cx="0" cy="2" r="5" fill="var(--ink)" />
        <circle cx="0" cy="2" r="2" fill="var(--yl)" style={{ animation: "cs-pulse .9s infinite" }} />
      </g>
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function CreditShop({
  packs = DEMO_PACKS,
  cards = DEMO_CARDS,
  initialPackId,
  initialCardId,
  autoStart = false,
  balance = 2_340_000,
  currency = "Rp",
  unit = "donasi",
  workspace = "Program Tujuan",
  formatPrice,
  formatAmount,
  copy,
  onPay,
  onDelivered,
  onCancel,
  speed = 1,
  className,
  style,
}: CreditShopProps) {
  const sc = "cs" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [packId, setPackId] = React.useState(initialPackId ?? packs[1]?.id ?? packs[0].id);
  const [cardId, setCardId] = React.useState(initialCardId ?? cards[0]?.id ?? "");
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [stamps, setStamps] = React.useState<Record<string, string>>({});
  const [bal, setBal] = React.useState(balance);
  const [shown, setShown] = React.useState(balance);
  const [inked, setInked] = React.useState(0);
  const [orderNo, setOrderNo] = React.useState("0402");
  const [err, setErr] = React.useState("");
  const [held, setHeld] = React.useState(false);
  const [pkg, setPkg] = React.useState<"none" | "table" | "end" | "bot">("none");
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const pad = React.useRef<HTMLCanvasElement | null>(null);

  const pack = packs.find((p) => p.id === packId) ?? packs[0];
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  const color = pack.color ?? "#5fb2e4";
  const row = Math.max(0, Math.min(2, packs.findIndex((p) => p.id === pack.id)));
  const busy = !["idle", "ready", "arrived", "delivered"].includes(phase);

  const fmtPrice = React.useCallback(
    (value: number) => (formatPrice ? formatPrice(value) : `${currency}${value.toLocaleString("id-ID")}`),
    [currency, formatPrice],
  );
  const fmtAmt = React.useCallback(
    (value: number) => (formatAmount ? formatAmount(value) : value.toLocaleString("id-ID")),
    [formatAmount],
  );

  const T = React.useCallback((ms: number) => ms / Math.max(0.2, speed), [speed]);

  const clear = React.useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  React.useEffect(() => clear, [clear]);

  const later = React.useCallback(
    (ms: number, f: () => void) => {
      timers.current.push(setTimeout(f, T(ms)));
    },
    [T],
  );

  const stamp = React.useCallback((k: string) => {
    setStamps((s) => ({
      ...s,
      [k]: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }),
    }));
  }, []);

  React.useEffect(() => {
    if (shown === bal) return;
    let raf = 0;
    const from = shown;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1300);
      setShown(Math.round(from + (bal - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bal]);

  const buy = React.useCallback(() => {
    clear();
    setErr("");
    setStamps({});
    setInked(0);
    setHeld(false);
    setPkg("none");
    setOrderNo(String(Math.floor(1000 + Math.random() * 9000)));
    setPhase("checking");
    later(1300, () => setHeld(true));
    later(1850, () => {
      setPhase("instock");
      stamp("inv");
    });
    later(2600, () => setPhase("packing"));
    later(3400, () => {
      setHeld(false);
      setPkg("table");
    });
    later(4500, () => {
      setPhase("ready");
      stamp("pack");
    });
  }, [clear, later, stamp]);

  React.useEffect(() => {
    if (!autoStart) return;
    const kick = setTimeout(() => {
      buy();
    }, 60);
    return () => {
      clearTimeout(kick);
      clear();
    };
  }, [autoStart, buy, clear]);

  const pay = async () => {
    setErr("");
    setPhase("paying");
    const t0 = performance.now();
    try {
      await onPay?.(pack, card);
    } catch {
      setErr("Verifikasi gagal. Coba ulangi beberapa saat lagi.");
      setPhase("ready");
      return;
    }
    const wait = Math.max(0, T(1400) - (performance.now() - t0));
    timers.current.push(
      setTimeout(() => {
        setPhase("approved");
        stamp("pay");
        later(900, () => setPkg("end"));
        later(1650, () => setPkg("bot"));
        later(2300, () => setPhase("shipping"));
        later(5000, () => {
          setPhase("arrived");
          stamp("ship");
        });
      }, wait),
    );
  };

  const sign = () => {
    const sig = pad.current?.toDataURL("image/png") ?? "";
    setPhase("delivered");
    stamp("sign");
    later(450, () => setBal((b) => b + pack.credits));
    onDelivered?.(pack, sig);
  };

  const reset = () => {
    clear();
    setPhase("idle");
    setStamps({});
    setInked(0);
    setHeld(false);
    setPkg("none");
    onCancel?.();
  };

  /* signature pad */
  React.useEffect(() => {
    const cv = pad.current;
    if (!cv || phase !== "arrived") return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(cv).color || "#104470";
    let down = false;
    let lx = 0;
    let ly = 0;
    let lw = 2.4;
    let lt = 0;
    let total = 0;
    const pos = (e: PointerEvent): [number, number] => {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const dn = (e: PointerEvent) => {
      down = true;
      cv.setPointerCapture(e.pointerId);
      [lx, ly] = pos(e);
      lt = performance.now();
    };
    const mv = (e: PointerEvent) => {
      if (!down) return;
      const [x, y] = pos(e);
      const now = performance.now();
      const d = Math.hypot(x - lx, y - ly);
      const w = Math.max(1, Math.min(3.4, 3.6 - (d / Math.max(1, now - lt)) * 1.6));
      lw = lw * 0.6 + w * 0.4;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(x, y);
      ctx.stroke();
      total += d;
      lx = x;
      ly = y;
      lt = now;
      setInked(total);
    };
    const up = () => {
      down = false;
    };
    cv.addEventListener("pointerdown", dn);
    cv.addEventListener("pointermove", mv);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      cv.removeEventListener("pointerdown", dn);
      cv.removeEventListener("pointermove", mv);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, [phase]);

  const clearPad = () => {
    const cv = pad.current;
    const ctx = cv?.getContext("2d");
    if (cv && ctx) ctx.clearRect(0, 0, cv.width, cv.height);
    setInked(0);
  };

  /* ── scene layout ── */
  const FLOOR = 360;
  const shelfY = [190, 265, 340];
  const binCy = shelfY.map((y) => y - 22);
  const atRack = phase === "checking" || (phase === "instock" && held);
  const robotX = atRack ? 262 : 325;
  const flip = atRack;
  let arm = 70;
  if (phase === "checking") arm = held ? (Math.atan2(binCy[row] - 248, 60) * 180) / Math.PI : -25;
  if (phase === "instock") arm = -32;
  if (phase === "packing") arm = held ? 14 : 55;
  if (phase === "paying") arm = 30;
  if (phase === "delivered") arm = -60;
  const face: Face =
    phase === "checking"
      ? "scan"
      : phase === "packing"
        ? "focus"
        : phase === "paying"
          ? "wait"
          : phase === "approved" || phase === "delivered"
            ? "joy"
            : "idle";
  const courierX = phase === "shipping" || at(phase, "arrived") ? 738 : 592;
  const walking = phase === "shipping";
  const pkgPos =
    pkg === "table"
      ? [448, 282]
      : pkg === "end"
        ? [528, 282]
        : pkg === "bot"
          ? [courierX, FLOOR - 46]
          : [448, 282];
  const pkgDur = pkg === "bot" && phase === "shipping" ? T(2700) : T(650);
  const droneX: Record<Phase, number> = {
    idle: 300,
    checking: 120,
    instock: 140,
    packing: 448,
    ready: 420,
    paying: 398,
    approved: 470,
    shipping: 690,
    arrived: 740,
    delivered: 740,
  };
  const droneY = phase === "checking" ? 82 : 70;
  const beam = phase === "checking" ? binCy[row] - droneY : 0;
  const paid = at(phase, "approved");

  const steps = DEFAULT_STEPS.map((s, idx) => ({
    ...s,
    label: copy?.stepLabels?.[idx] ?? s.label,
  }));

  const note: Record<Phase, string> = {
    idle: "Pos siap · menunggu konfirmasi paket",
    checking: `Q-1 memindai pos RAB baris ${"ABC"[row]}`,
    instock: `Pos RAB ${"ABC"[row]} · ${fmtAmt(pack.credits)} siap dialokasikan`,
    packing: "R-07 menyiapkan berkas alokasi di meja RAB",
    ready: "Berkas siap · menunggu konfirmasi pembayaran",
    paying: "Mencatat & memverifikasi transaksi…",
    approved: "Tercatat · tanda terima digital dicetak",
    shipping: `D-2 menyalurkan paket ke ${workspace}`,
    arrived: "D-2 tiba · tanda tangan komitmen diperlukan",
    delivered: `Tersalurkan · +${fmtAmt(pack.credits)} ${unit}`,
  };

  // GN-OTA Brand Theme Tokens (Blue, Sky, Navy Ink, Warm Gold Accent, Crisp White Paper)
  const css = `
.${sc}{--paper:#ffffff;--paper2:#eff7fc;--ink:#104470;--ink2:rgba(16,68,112,.72);--ink3:rgba(16,68,112,.45);--line:#d8e5f1;--or:#286caf;--tl:#5fb2e4;--yl:#f8c040;--scr:#104470;--scr-ink:#dff0fa;--good:#1e7e4a;--bad:#c0392b;--glass:rgba(255,255,255,.4);--glass2:rgba(239,247,252,.38);--glass3:rgba(255,255,255,.26);--glass-strong:rgba(255,255,255,.62);--glass-bd:rgba(255,255,255,.72);--mono:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;--serif:var(--font-heading),Georgia,serif;color:var(--ink)}
@keyframes cs-scan{from{transform:translateY(-9px)}to{transform:translateY(9px)}}
@keyframes cs-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes cs-dot{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes cs-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes cs-hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes cs-rotor{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
@keyframes cs-leg{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes cs-bob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}
@keyframes cs-flag{from{transform:scaleX(1)}to{transform:scaleX(.7)}}
@keyframes cs-belt{to{stroke-dashoffset:-16}}
@keyframes cs-drop{0%{transform:translateY(-46px);opacity:0}20%{opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes cs-print{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes cs-pop{0%{opacity:0;transform:scale(.5) rotate(-14deg)}60%{opacity:1;transform:scale(1.08) rotate(-9deg)}100%{opacity:1;transform:scale(1) rotate(-10deg)}}
@keyframes cs-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cs-burst{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes cs-lid{to{transform:rotate(-38deg)}}
@keyframes cs-caret{0%,49%{opacity:1}50%,100%{opacity:0}}
.${sc} .cs-mv{transition-property:transform;transition-timing-function:cubic-bezier(.5,0,.25,1)}
.${sc} .cs-in{animation:cs-in .35s cubic-bezier(.2,.8,.2,1) both}
.${sc} .cs-btn{border:1px solid var(--glass-bd);box-shadow:0 10px 24px -14px rgba(16,68,112,.55),inset 0 1px 0 rgba(255,255,255,.55);-webkit-backdrop-filter:blur(10px) saturate(140%);backdrop-filter:blur(10px) saturate(140%);transition:transform .08s,box-shadow .08s}
.${sc} .cs-btn:not(:disabled):active{transform:translateY(1px);box-shadow:0 4px 12px -10px rgba(16,68,112,.55),inset 0 1px 0 rgba(255,255,255,.55)}
.${sc} .cs-btn:disabled{opacity:.45;cursor:not-allowed}
.${sc} .cs-scroll::-webkit-scrollbar{width:6px}.${sc} .cs-scroll::-webkit-scrollbar-thumb{background:var(--line);border-radius:6px}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;transition-duration:1ms!important}}
`;

  const mono: React.CSSProperties = { fontFamily: "var(--mono)" };
  const depotTitle = copy?.depotTitle ?? "DEPOT AMANAH";
  const bayCode = copy?.bayCode ?? "GN01";
  const workspaceShort = workspace.length > 13 ? `${workspace.slice(0, 12)}…` : workspace;

  return (
    <div
      className={cn(sc, "relative w-full overflow-clip rounded-[24px] border shadow-[0_28px_64px_-30px_rgba(16,68,112,0.42),inset_0_1px_0_rgba(255,255,255,0.7)]", className)}
      style={{
        background: "var(--glass)",
        borderColor: "var(--glass-bd)",
        fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
        WebkitBackdropFilter: "blur(22px) saturate(150%)",
        backdropFilter: "blur(22px) saturate(150%)",
        ...style,
      }}
    >
      <style>{css}</style>

      <div className="relative grid lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ── scene ── */}
        <div className="relative flex flex-col lg:h-[540px]">
          {/* live fund counter badge */}
          <div
            className="absolute right-3 top-3 z-30 flex items-stretch overflow-hidden rounded-full border-[1.5px] text-[11px]"
            style={{ ...mono, borderColor: "var(--glass-bd)", background: "var(--glass-strong)", boxShadow: "0 8px 18px -12px rgba(16,68,112,0.5)", WebkitBackdropFilter: "blur(12px)", backdropFilter: "blur(12px)" }}
          >
            <span className="grid place-items-center px-3 font-bold" style={{ background: "var(--ink)", color: "var(--paper)" }}>
              {copy?.balancePrefix ?? "DANA"}
            </span>
            <span
              className="px-3 py-1.5 font-bold tabular-nums"
              style={{ color: phase === "delivered" && shown !== bal ? "var(--good)" : "var(--ink)" }}
            >
              {fmtAmt(shown)}{" "}
              <span style={{ color: "var(--ink3)" }}>{copy?.balanceUnit ?? ""}</span>
            </span>
          </div>

          <div className="relative aspect-[800/510] w-full lg:aspect-auto lg:min-h-0 lg:flex-1">
            <svg
              viewBox="0 -80 800 510"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMax meet"
              role="img"
              aria-label={note[phase]}
            >
              <defs>
                <pattern id={sc + "dots"} width="16" height="16" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="var(--ink)" opacity=".11" />
                </pattern>
                <pattern id={sc + "hatch"} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ink)" strokeWidth="1.2" opacity=".18" />
                </pattern>
                <pattern id={sc + "chev"} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="7" height="14" fill="var(--yl)" />
                  <rect x="7" width="7" height="14" fill="var(--ink)" />
                </pattern>
              </defs>

              <rect x="0" y="-80" width="800" height="510" fill={`url(#${sc}dots)`} />
              <text x="400" y="-4" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="2">
                {copy?.figureCaption ?? "FIG. 01 — ALUR PENYALURAN & VERIFIKASI RAB · GN-OTA"}
              </text>

              {/* ceiling + lamps */}
              <line x1="0" y1="28" x2="800" y2="28" stroke="var(--ink)" strokeWidth="2" />
              {[150, 450].map((x) => (
                <g key={x}>
                  <line x1={x} y1="28" x2={x} y2="52" stroke="var(--ink)" strokeWidth="1.6" />
                  <path d={`M${x - 16} 64 L${x - 8} 52 L${x + 8} 52 L${x + 16} 64 Z`} fill="var(--ink)" />
                  <path d={`M${x - 16} 64 L${x - 70} 340 L${x + 70} 340 L${x + 16} 64 Z`} fill="var(--tl)" opacity=".1" />
                </g>
              ))}

              {/* sign */}
              <g transform="translate(295 84)">
                <rect x="0" y="0" width="204" height="34" rx="4" fill="var(--ink)" />
                <text x="14" y="22" fontSize="13.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--paper)" letterSpacing="1.6">
                  {depotTitle}
                </text>
                <rect x="156" y="7" width="40" height="20" rx="3" fill="var(--yl)" />
                <text x="176" y="21" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)">
                  {bayCode}
                </text>
              </g>

              {/* floor */}
              <rect x="0" y={FLOOR} width="800" height="70" fill="var(--paper2)" />
              <rect x="0" y={FLOOR} width="800" height="70" fill={`url(#${sc}hatch)`} />
              <line x1="0" y1={FLOOR} x2="800" y2={FLOOR} stroke="var(--ink)" strokeWidth="2.4" />
              <line x1="225" y1={FLOOR + 6} x2="360" y2={FLOOR + 6} stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 5" />
              <text x="228" y={FLOOR + 22} fontSize="8" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="1">
                JALUR 01
              </text>

              {/* rack */}
              <rect x="30" y="110" width="174" height="250" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
              <text x="34" y="104" fontSize="8.5" fontFamily="var(--mono)" fill="var(--ink2)" letterSpacing="1">
                {copy?.rackTitle ?? "RAK A · ALOKASI RAB"}
              </text>
              {shelfY.map((y, r) => {
                const p = packs[r];
                return (
                  <g key={y}>
                    <line x1="30" y1={y} x2="204" y2={y} stroke="var(--ink)" strokeWidth="3" />
                    {[0, 1, 2].map((c) => {
                      const picked = r === row && c === 2 && (held || at(phase, "instock"));
                      if (picked) {
                        return (
                          <rect
                            key={c}
                            x={142}
                            y={y - 42}
                            width="52"
                            height="42"
                            fill={`url(#${sc}hatch)`}
                            stroke="var(--ink)"
                            strokeWidth="1.4"
                            strokeDasharray="3 3"
                          />
                        );
                      }
                      const lit = r === row && phase === "checking";
                      return (
                        <g key={c}>
                          <rect
                            x={40 + c * 51}
                            y={y - 42}
                            width="48"
                            height="42"
                            rx="3"
                            fill={p?.color ?? "var(--paper2)"}
                            stroke="var(--ink)"
                            strokeWidth="2"
                          />
                          <rect
                            x={48 + c * 51}
                            y={y - 30}
                            width="32"
                            height="14"
                            rx="2"
                            fill="var(--paper)"
                            stroke="var(--ink)"
                            strokeWidth="1.4"
                          />
                          <text
                            x={64 + c * 51}
                            y={y - 20}
                            textAnchor="middle"
                            fontSize="7.5"
                            fontWeight="700"
                            fontFamily="var(--mono)"
                            fill="var(--ink)"
                          >
                            {c === 0 && p ? shortNum(p.credits) : "ABC"[r] + (c + 1)}
                          </text>
                          {lit && (
                            <rect
                              x={40 + c * 51}
                              y={y - 42}
                              width="48"
                              height="42"
                              rx="3"
                              fill="none"
                              stroke="var(--yl)"
                              strokeWidth="3"
                              style={{ animation: "cs-pulse .5s infinite" }}
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* bench + conveyor */}
              <rect x="370" y="282" width="166" height="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
              <line
                x1="372"
                y1="288"
                x2="534"
                y2="288"
                stroke="var(--ink)"
                strokeWidth="1.6"
                strokeDasharray="6 10"
                style={{ animation: pkg === "end" || phase === "approved" ? "cs-belt .3s linear infinite" : undefined }}
              />
              {[384, 520].map((x) => (
                <rect key={x} x={x} y="294" width="8" height="66" fill="var(--ink)" />
              ))}
              <path d="M536 282 L578 314 L578 322 L536 294 Z" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2" />
              <text x="434" y="312" fontSize="8" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="1">
                {copy?.benchLabel ?? "MEJA RAB"}
              </text>

              {/* terminal */}
              <g transform="translate(374 232)">
                <rect x="0" y="12" width="44" height="38" rx="4" fill="var(--ink)" />
                <rect x="5" y="17" width="34" height="16" rx="2" fill="var(--scr)" />
                <text
                  x="22"
                  y="29"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fontFamily="var(--mono)"
                  fill={paid ? "#6ee7b7" : phase === "paying" ? "var(--yl)" : "var(--scr-ink)"}
                >
                  {phase === "paying" ? "···" : paid ? "SAH" : phase === "ready" ? shortNum(pack.price) : "-- --"}
                </text>
                {[0, 1, 2].map((c) => (
                  <rect key={c} x={7 + c * 11} y="38" width="8" height="6" rx="1" fill="var(--paper2)" opacity=".7" />
                ))}
                {paid && (
                  <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", animation: "cs-print .9s steps(8) both" }}>
                    <path
                      d="M8 12 L8 -26 L12 -29 L16 -26 L20 -29 L24 -26 L28 -29 L32 -26 L36 -29 L36 12 Z"
                      fill="var(--paper)"
                      stroke="var(--ink)"
                      strokeWidth="1.4"
                    />
                    {[0, 1, 2, 3].map((k) => (
                      <line
                        key={k}
                        x1="12"
                        y1={-20 + k * 7}
                        x2={k === 3 ? 32 : 26}
                        y2={-20 + k * 7}
                        stroke="var(--ink)"
                        strokeWidth="1.4"
                      />
                    ))}
                  </g>
                )}
              </g>

              {/* hatch + destination school/program */}
              <rect x="604" y="226" width="56" height="134" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2.4" />
              <rect x="604" y="226" width="56" height="12" fill={`url(#${sc}chev)`} stroke="var(--ink)" strokeWidth="2" />
              <text x="632" y="252" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink2)">
                {copy?.exitLabel ?? "KIRIM"}
              </text>
              <g transform="translate(704 214)">
                <rect x="0" y="0" width="84" height="146" rx="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                {[0, 1, 2].map((r) =>
                  [0, 1].map((c) => (
                    <rect
                      key={`${r}-${c}`}
                      x={12 + c * 36}
                      y={14 + r * 28}
                      width="24"
                      height="16"
                      rx="2"
                      fill={(r + c) % 2 ? "var(--yl)" : "var(--paper2)"}
                      stroke="var(--ink)"
                      strokeWidth="1.6"
                    />
                  )),
                )}
                <rect x="28" y="104" width="28" height="42" rx="2" fill="var(--ink)" />
                <circle cx="50" cy="126" r="2" fill="var(--yl)" />
                <line x1="84" y1="0" x2="84" y2="-30" stroke="var(--ink)" strokeWidth="2" />
                <path d="M84 -30 L104 -24 L84 -18 Z" fill="var(--or)" stroke="var(--ink)" strokeWidth="1.6" />
              </g>
              <g transform="translate(746 196)">
                <rect
                  x={-(workspaceShort.length * 3.1 + 10)}
                  y="-11"
                  width={workspaceShort.length * 6.2 + 20}
                  height="18"
                  rx="3"
                  fill="var(--ink)"
                />
                <text x="0" y="2" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--paper)">
                  {workspaceShort.toUpperCase()}
                </text>
              </g>

              {/* parcel */}
              {pkg !== "none" && (
                <g
                  className="cs-mv"
                  style={{
                    transform: `translate(${pkgPos[0]}px, ${pkgPos[1]}px)`,
                    transitionDuration: `${pkgDur}ms`,
                    transitionTimingFunction: phase === "shipping" ? "linear" : undefined,
                  }}
                >
                  <g style={{ animation: walking ? "cs-bob .34s ease-in-out infinite alternate" : undefined }}>
                    <rect x="-19" y="-28" width="38" height="28" rx="3" fill="#dff0fa" stroke="var(--ink)" strokeWidth="2" />
                    <rect x="-3" y="-28" width="6" height="28" fill={color} stroke="var(--ink)" strokeWidth="1.2" />
                    <g
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "0% 100%",
                        animation: phase === "delivered" ? "cs-lid .5s cubic-bezier(.3,1.5,.5,1) forwards" : undefined,
                      }}
                    >
                      <rect x="-21" y="-33" width="42" height="6" rx="2" fill="#bfe0f4" stroke="var(--ink)" strokeWidth="2" />
                    </g>
                    {phase !== "packing" && (
                      <rect x="6" y="-20" width="10" height="7" rx="1" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" />
                    )}
                  </g>
                  {phase === "packing" &&
                    [0, 1, 2, 3, 4].map((k) => (
                      <g key={k} transform={`translate(${(k % 3) * 9 - 9} -36)`}>
                        <rect
                          x="-4"
                          y="-4"
                          width="8"
                          height="8"
                          rx="1.5"
                          fill={k % 2 === 0 ? "var(--yl)" : color}
                          stroke="var(--ink)"
                          strokeWidth="1.2"
                          style={{ animation: `cs-drop .55s ${k * 0.17}s ease-in infinite` }}
                        />
                      </g>
                    ))}
                  {phase === "delivered" &&
                    Array.from({ length: 16 }, (_, k) => {
                      const a = -Math.PI / 2 + (k - 7.5) * 0.17;
                      const r = 50 + (k % 4) * 16;
                      const burstStyle = {
                        "--dx": `${Math.cos(a) * r}px`,
                        "--dy": `${Math.sin(a) * r}px`,
                        "--r": `${k * 40}deg`,
                        animation: `cs-burst 1.1s ${k * 0.03}s cubic-bezier(.2,.8,.3,1) both`,
                      } as React.CSSProperties;
                      return (
                        <rect
                          key={k}
                          x="-4"
                          y="-38"
                          width="8"
                          height="8"
                          rx="1.5"
                          fill={k % 3 === 0 ? "var(--yl)" : k % 3 === 1 ? "var(--tl)" : "var(--or)"}
                          stroke="var(--ink)"
                          strokeWidth="1.2"
                          style={burstStyle}
                        />
                      );
                    })}
                </g>
              )}

              {/* D-2 courier */}
              <g
                className="cs-mv"
                style={{
                  transform: `translate(${courierX}px, ${FLOOR}px)`,
                  transitionDuration: `${walking ? T(2700) : T(600)}ms`,
                  transitionTimingFunction: walking ? "linear" : undefined,
                }}
              >
                <Courier walking={walking} flag={at(phase, "approved")} />
              </g>
              {phase === "arrived" && (
                <g transform={`translate(${courierX - 72} ${FLOOR - 108})`}>
                  <g style={{ animation: "cs-in .35s both" }}>
                    <rect x="0" y="0" width="90" height="24" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
                    <path d="M62 24 L70 34 L72 24" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
                    <text x="45" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)">
                      {copy?.signBubble ?? "TANDA TANGAN"}
                    </text>
                  </g>
                </g>
              )}

              {/* R-07 picker */}
              <g className="cs-mv" style={{ transform: `translate(${robotX}px, ${FLOOR}px)`, transitionDuration: `${T(800)}ms` }}>
                <g style={{ transform: flip ? "scaleX(-1)" : "scaleX(1)", transition: "transform .35s" }}>
                  <Picker arm={arm} hold={held} holdColor={color} face={face} flip={flip} />
                </g>
              </g>

              {/* Q-1 drone */}
              <g className="cs-mv" style={{ transform: `translate(${droneX[phase]}px, ${droneY}px)`, transitionDuration: `${T(900)}ms` }}>
                <Drone beam={beam} />
                <g transform="translate(18 -26)">
                  <line x1="-6" y1="14" x2="0" y2="4" stroke="var(--ink)" strokeWidth="1" />
                  <text x="2" y="2" fontSize="8" fontFamily="var(--mono)" fill="var(--ink2)">
                    Q-1
                  </text>
                </g>
              </g>

              {/* delivered stamp */}
              {phase === "delivered" && (
                <g transform="translate(646 146)">
                  <g
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "50% 50%",
                      animation: "cs-pop .45s .25s cubic-bezier(.2,.9,.3,1.3) both",
                    }}
                  >
                    <rect x="-76" y="-20" width="152" height="40" rx="4" fill="var(--paper)" stroke="var(--good)" strokeWidth="3" />
                    <rect x="-70" y="-14" width="140" height="28" rx="2" fill="none" stroke="var(--good)" strokeWidth="1.2" />
                    <text x="0" y="6" textAnchor="middle" fontSize="14.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--good)" letterSpacing="2.4">
                      {copy?.deliveredStamp ?? "TERSALURKAN"}
                    </text>
                  </g>
                </g>
              )}

              {/* registration marks */}
              {[
                [10, -66, 1, 1],
                [790, -66, -1, 1],
              ].map(([x, y, sx, sy], k) => (
                <path key={k} d={`M${x} ${y + 14 * sy} L${x} ${y} L${x + 14 * sx} ${y}`} fill="none" stroke="var(--ink)" strokeWidth="1.4" opacity=".4" />
              ))}
            </svg>
          </div>

          {/* status strip */}
          <div
            className="relative flex items-center gap-3 border-t-[1.5px] px-4 py-2.5 text-[11.5px] lg:absolute lg:inset-x-0 lg:bottom-0"
            style={{ ...mono, borderColor: "var(--glass-bd)", background: "var(--glass)", WebkitBackdropFilter: "blur(14px)", backdropFilter: "blur(14px)" }}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                background: phase === "delivered" ? "var(--good)" : busy ? "var(--or)" : "var(--ink3)",
                animation: busy ? "cs-pulse .8s infinite" : undefined,
              }}
            />
            <span key={phase} className="cs-in truncate uppercase tracking-[0.06em]">
              {note[phase]}
            </span>
            <span className="ml-auto shrink-0" style={{ color: "var(--ink3)" }}>
              SLIP №{orderNo}
            </span>
          </div>
        </div>

        {/* ── slip panel ── */}
        <aside
          className="cs-scroll relative flex flex-col border-t lg:h-[540px] lg:overflow-y-auto lg:border-l lg:border-t-0"
          style={{
            borderColor: "var(--glass-bd)",
            background: "var(--glass-strong)",
            WebkitBackdropFilter: "blur(18px) saturate(140%)",
            backdropFilter: "blur(18px) saturate(140%)",
          }}
        >
          <div
            className="flex items-baseline justify-between border-b px-5 py-3 text-[10.5px] uppercase tracking-[0.12em]"
            style={{ ...mono, borderColor: "var(--glass-bd)" }}
          >
            <span className="font-bold">{copy?.slipTitle ?? "Slip Penyaluran"}</span>
            <span style={{ color: "var(--ink3)" }}>№ {orderNo}</span>
          </div>

          {/* checklist */}
          <ol className="grid grid-cols-5 border-b" style={{ borderColor: "var(--glass-bd)" }}>
            {steps.map((s, i) => {
              const done = at(phase, s.done) && !!stamps[s.id];
              const active = at(phase, s.from) && !done;
              return (
                <li
                  key={s.id}
                  className="flex flex-col gap-1 px-2 py-2.5"
                  style={{
                    borderLeft: i ? "1px solid var(--glass-bd)" : undefined,
                    background: active ? "var(--yl)" : undefined,
                    color: active ? "#104470" : undefined,
                  }}
                >
                  <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase" style={mono}>
                    <span
                      className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px] text-[9px] leading-none"
                      style={{
                        borderColor: "currentColor",
                        background: done ? "var(--ink)" : undefined,
                        color: done ? "var(--paper)" : undefined,
                      }}
                    >
                      {done ? "✓" : ""}
                    </span>
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className="text-[8.5px] tabular-nums" style={{ ...mono, opacity: 0.65 }}>
                    {stamps[s.id] ?? (active ? <span style={{ animation: "cs-caret 1s infinite" }}>▍</span> : "--:--:--")}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-1 flex-col p-5">
            {(phase === "idle" || phase === "checking" || phase === "instock" || phase === "packing") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[28px] font-semibold leading-tight" style={{ fontFamily: "var(--serif)" }}>
                  {copy?.idleHeading ?? "Siapkan alokasi"}
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  {copy?.idleSubtitle ?? "R-07 mengambil pos RAB dan menyiapkan berkas penyaluran Anda."}
                </div>
                <div className="mt-4 flex flex-col">
                  {packs.map((p, i) => {
                    const on = p.id === packId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={phase !== "idle"}
                        onClick={() => setPackId(p.id)}
                        aria-pressed={on}
                        className="group relative flex items-center gap-3 py-3 text-left outline-none focus-visible:ring-2 disabled:cursor-default"
                        style={{
                          borderTop: i ? "1px dashed var(--ink3)" : undefined,
                          opacity: phase !== "idle" && !on ? 0.35 : 1,
                        }}
                      >
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px]"
                          style={{ borderColor: "var(--ink)", background: on ? "var(--ink)" : "var(--paper)" }}
                        >
                          {on && <span className="h-2 w-2 rounded-full" style={{ background: "var(--yl)" }} />}
                        </span>
                        <span
                          className="h-8 w-2 shrink-0 rounded-full border-[1.5px]"
                          style={{ background: p.color, borderColor: "var(--ink)" }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[14px] font-semibold tracking-[-0.01em]">{p.name}</span>
                            {p.tag && (
                              <span
                                className="shrink-0 rounded-full border-[1.5px] px-1.5 py-px text-[8.5px] font-bold uppercase tracking-[0.06em]"
                                style={{ ...mono, borderColor: "var(--or)", color: "var(--or)" }}
                              >
                                {p.tag}
                              </span>
                            )}
                          </span>
                          <span className="block text-[10.5px] uppercase tracking-[0.06em]" style={{ ...mono, color: "var(--ink3)" }}>
                            {fmtPrice(p.price)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={buy}
                    disabled={phase !== "idle"}
                    className="cs-btn flex h-12 w-full items-center justify-between rounded-full px-5 text-[12.5px] font-bold uppercase tracking-[0.08em] outline-none focus-visible:ring-2"
                    style={{ ...mono, background: "var(--or)", color: "#ffffff" }}
                  >
                    <span>{phase === "idle" ? (copy?.placeOrderLabel ?? "Mulai proses") : (copy?.workingLabel ?? "Menyiapkan RAB…")}</span>
                    <span>{fmtPrice(pack.price)} →</span>
                  </button>
                </div>
              </div>
            )}

            {(phase === "ready" || phase === "paying") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[24px] font-semibold leading-tight" style={{ fontFamily: "var(--serif)" }}>
                  {copy?.checkoutHeading ?? "Konfirmasi Donasi"}
                </div>
                <div className="mt-3 rounded-2xl border p-3" style={{ borderColor: "var(--glass-bd)", background: "var(--glass2)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold">{pack.name}</span>
                    <span className="shrink-0 text-[13px] font-semibold tabular-nums">{fmtPrice(pack.price)}</span>
                  </div>
                  <div className="mt-0.5 flex justify-between text-[10px] uppercase tracking-[0.06em]" style={{ ...mono, color: "var(--ink3)" }}>
                    <span>{copy?.courierFeeLabel ?? "Biaya platform"}</span>
                    <span>{copy?.courierFeeValue ?? "Rp0 (Gratis)"}</span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between border-t-[1.5px] pt-2" style={{ borderColor: "var(--ink)" }}>
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em]" style={mono}>
                      Total
                    </span>
                    <span className="text-[19px] font-semibold tabular-nums tracking-[-0.02em]">{fmtPrice(pack.price)}</span>
                  </div>
                </div>

                <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.12em]" style={mono}>
                  {copy?.payWithLabel ?? "Kanal Pembayaran"}
                </div>
                <div className="mt-1.5 flex max-h-[172px] flex-col gap-1.5 overflow-y-auto pr-0.5">
                  {cards.map((c) => {
                    const on = c.id === cardId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={phase === "paying"}
                        onClick={() => setCardId(c.id)}
                        aria-pressed={on}
                        className="flex items-center gap-2.5 rounded-xl border-[1.5px] px-3 py-2 text-left outline-none transition-colors focus-visible:ring-2"
                        style={{
                          borderColor: on ? "var(--ink)" : "var(--glass-bd)",
                          background: on ? "var(--glass-strong)" : "var(--glass)",
                          boxShadow: on ? "2px 2px 0 var(--ink)" : undefined,
                        }}
                      >
                        <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border-[1.5px]" style={{ borderColor: "var(--ink)" }}>
                          {on && <span className="h-2 w-2 rounded-full" style={{ background: "var(--or)" }} />}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{c.brand}</span>
                        <span className="shrink-0 text-[11px] tabular-nums" style={mono}>
                          •••• {c.last4}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {err && (
                  <div className="mt-2 text-[12px]" style={{ ...mono, color: "var(--bad)" }}>
                    {err}
                  </div>
                )}
                <div className="sticky bottom-0 z-10 -mx-1 mt-auto flex flex-col gap-1.5 bg-gradient-to-t from-white/95 via-white/85 to-transparent px-1 pt-3 pb-0.5 backdrop-blur-[2px]">
                  <button
                    type="button"
                    onClick={pay}
                    disabled={phase === "paying"}
                    className="cs-btn flex h-11 w-full items-center justify-between rounded-full px-5 text-[12px] font-bold uppercase tracking-[0.08em] outline-none focus-visible:ring-2"
                    style={{ ...mono, background: "var(--or)", color: "#ffffff" }}
                  >
                    <span>{phase === "paying" ? (copy?.authorisingLabel ?? "Memverifikasi…") : (copy?.payNowLabel ?? "Konfirmasi Bayar")}</span>
                    <span>{fmtPrice(pack.price)} →</span>
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    disabled={phase === "paying"}
                    className="h-7 text-[10.5px] uppercase tracking-[0.1em] underline-offset-4 hover:underline disabled:opacity-40"
                    style={{ ...mono, color: "var(--ink2)" }}
                  >
                    {copy?.cancelLabel ?? "Ubah rincian donasi"}
                  </button>
                </div>
              </div>
            )}

            {(phase === "approved" || phase === "shipping") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[28px] font-semibold leading-tight" style={{ fontFamily: "var(--serif)" }}>
                  {copy?.paidHeading ?? "Donasi tercatat."}
                </div>
                <div
                  className="relative mt-4 rounded-t-xl border-[1.5px] px-4 pb-5 pt-3 text-[11.5px] leading-[1.75]"
                  style={{ ...mono, borderColor: "var(--glass-bd)", background: "var(--glass2)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}
                >
                  <div className="text-center font-bold tracking-[0.16em]">
                    {depotTitle} {bayCode}
                  </div>
                  <div className="text-center" style={{ color: "var(--ink3)" }}>
                    {new Date().toLocaleString("id-ID")}
                  </div>
                  <div className="my-1.5 border-t border-dashed" style={{ borderColor: "var(--ink3)" }} />
                  <div className="flex justify-between gap-2">
                    <span className="truncate">{pack.name.toUpperCase()}</span>
                    <span className="shrink-0">{fmtPrice(pack.price)}</span>
                  </div>
                  <div className="flex justify-between gap-2" style={{ color: "var(--ink3)" }}>
                    <span>{card.brand.toUpperCase()}</span>
                    <span>•••• {card.last4}</span>
                  </div>
                  <div className="my-1.5 border-t border-dashed" style={{ borderColor: "var(--ink3)" }} />
                  <div className="flex justify-between font-bold">
                    <span>TOTAL</span>
                    <span>{fmtPrice(pack.price)}</span>
                  </div>
                  <span
                    className="absolute -bottom-[7px] left-0 right-0 h-3"
                    style={{
                      background:
                        "linear-gradient(-45deg, var(--paper) 5px, transparent 0), linear-gradient(45deg, var(--paper) 5px, transparent 0)",
                      backgroundSize: "10px 10px",
                      backgroundPosition: "0 4px",
                    }}
                  />
                </div>
                <div className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.12em]" style={mono}>
                  {copy?.courierSectionLabel ?? "Penyaluran"}
                </div>
                <div className="mt-2 rounded-2xl border-[1.5px] p-3" style={{ borderColor: "var(--ink)" }}>
                  <div className="flex justify-between text-[11px] uppercase" style={mono}>
                    <span>D-2 · Kurir RAB</span>
                    <span style={{ color: "var(--or)" }}>
                      {phase === "shipping" ? (copy?.courierEnRoute ?? "Menyalurkan") : (copy?.courierLoading ?? "Memuat")}
                    </span>
                  </div>
                  <div className="relative mt-2.5 h-3 overflow-hidden rounded-full border-[1.5px]" style={{ borderColor: "var(--ink)" }}>
                    <div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        width: phase === "shipping" ? "100%" : "8%",
                        transition: `width ${T(2700)}ms linear`,
                        background: "linear-gradient(90deg, #286caf, #5fb2e4)",
                      }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[9.5px] uppercase" style={{ ...mono, color: "var(--ink3)" }}>
                    <span>{bayCode}</span>
                    <span className="truncate max-w-[160px]">{workspace}</span>
                  </div>
                </div>
              </div>
            )}

            {phase === "arrived" && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[28px] font-semibold leading-tight" style={{ fontFamily: "var(--serif)" }}>
                  {copy?.signHeading ?? "Tanda tangan akad."}
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  {copy?.signSubtitle ?? `Bubuhkan paraf untuk menyalurkan ${fmtPrice(pack.price)} ke ${workspace}.`}
                </div>
                <div
                  className="relative mt-4 h-[150px] overflow-hidden rounded-2xl border-[1.5px]"
                  style={{ borderColor: "var(--glass-bd)", background: "var(--glass2)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}
                >
                  <canvas
                    ref={pad}
                    className="absolute inset-0 h-full w-full touch-none"
                    style={{ color: "var(--ink)", cursor: "crosshair" }}
                    aria-label="Area tanda tangan donatur"
                  />
                  <span className="pointer-events-none absolute bottom-7 left-4 text-[22px] font-bold" style={{ fontFamily: "var(--serif)" }}>
                    ✕
                  </span>
                  <div className="pointer-events-none absolute bottom-8 left-10 right-4 border-b-[1.5px]" style={{ borderColor: "var(--ink)" }} />
                  <span
                    className="pointer-events-none absolute bottom-2 left-10 text-[9.5px] uppercase tracking-[0.12em]"
                    style={{ ...mono, color: "var(--ink3)" }}
                  >
                    {copy?.signPadCaption ?? "Paraf Donatur"}
                  </span>
                  <button
                    type="button"
                    onClick={clearPad}
                    className="absolute right-2 top-2 rounded-full border-[1.5px] px-2.5 py-0.5 text-[10px] uppercase"
                    style={{ ...mono, borderColor: "var(--glass-bd)", background: "var(--glass-strong)" }}
                  >
                    {copy?.clearLabel ?? "Hapus"}
                  </button>
                </div>
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={sign}
                    disabled={inked < 45}
                    className="cs-btn flex h-12 w-full items-center justify-between rounded-full px-5 text-[12.5px] font-bold uppercase tracking-[0.08em] outline-none focus-visible:ring-2"
                    style={{ ...mono, background: "var(--ink)", color: "var(--paper)" }}
                  >
                    <span>{copy?.acceptLabel ?? "Sahkan Penyaluran"}</span>
                    <span>✓</span>
                  </button>
                </div>
              </div>
            )}

            {phase === "delivered" && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[28px] font-semibold leading-tight" style={{ fontFamily: "var(--serif)" }}>
                  {copy?.deliveredHeading ?? "Amanah tersalurkan."}
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  {copy?.deliveredSubtitle ?? `Tercatat, ditandatangani, dan masuk ke pos RAB ${workspace}.`}
                </div>
                <div className="relative mt-6 rounded-2xl border-[1.5px] p-4" style={{ borderColor: "var(--glass-bd)", background: "var(--glass2)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}>
                  <div className="text-[10.5px] font-bold uppercase tracking-[0.12em]" style={mono}>
                    {copy?.balanceCardLabel ?? "Total Dana Terhimpun"}
                  </div>
                  <div className="mt-1 text-[34px] font-semibold leading-none tabular-nums tracking-[-0.03em]">
                    {fmtAmt(shown)}
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold uppercase" style={{ ...mono, color: "var(--good)" }}>
                    +{fmtPrice(pack.credits)} tercatat
                  </div>
                  <span
                    className="absolute -right-2 -top-4 rounded-full border-[2px] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ ...mono, borderColor: "var(--good)", color: "var(--good)", background: "var(--glass-strong)", transform: "rotate(6deg)" }}
                  >
                    {copy?.deliveredStamp ?? "Tercatat"}
                  </span>
                </div>
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={reset}
                    className="cs-btn flex h-12 w-full items-center justify-between rounded-full px-5 text-[12.5px] font-bold uppercase tracking-[0.08em] outline-none focus-visible:ring-2"
                    style={{ ...mono, background: "var(--glass-strong)", color: "var(--ink)" }}
                  >
                    <span>{copy?.newOrderLabel ?? "Kirim donasi lagi"}</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreditShop;
