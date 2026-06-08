import { useEffect, useState } from "react";
import { Pencil, X, Maximize2, Check } from "lucide-react";
import Header from "../components/Header";
import Coachmark from "../components/Coachmark";
import { INITIAL_GROUPS, MediaLogo } from "./Trieur";

/* ============================================================
 * BREV — Tableau de bord
 * Fond #8C58FA quadrillé, widgets blancs / violet clair / jaune.
 * Border-radius 7px, shadow 0 8px 32px rgba(108,99,255,.2)
 * Font display: Syne (Google Fonts), corps: Hiragino Kaku.
 * ============================================================ */

const YELLOW = "#FFBD00";
const GRAY = "#9CA3AF";

const MEDIA_STYLES = {
  llm: { name: "La Lettre Du Musicien", bg: "#474747", kind: "llm" },
  of:  { name: "ouest france",          bg: "#FF3333", kind: "of"  },
  lm:  { name: "Le Monde",              bg: "#426AE8", kind: "lm"  },
  rtl: { name: "RTL",                   bg: "#FF3333", kind: "rtl" },
  fig: { name: "LE FIGARO",             bg: "#426AE8", kind: "fig" },
};

/* ─── Widget : Suivi de pige (timeline) ─────────────────────── */
function TimelineWidget() {
  const bars = [
    { row: 0, from: 0.02, to: 0.06, color: YELLOW, dotStart: true, dotEnd: true },
    { row: 0, from: 0.20, to: 0.38, color: GRAY, dotStart: true },
    { row: 0, from: 0.50, to: 0.66, color: YELLOW, dotStart: true, dotEnd: true },
    { row: 1, from: 0.08, to: 0.13, color: YELLOW, dotStart: true, dotEnd: true },
    { row: 1, from: 0.17, to: 0.32, color: YELLOW, dotStart: true, dotEnd: true },
    { row: 1, from: 0.38, to: 0.54, color: GRAY, dotStart: true },
    { row: 1, from: 0.66, to: 0.78, color: GRAY, dotStart: true },
  ];

  const W = 320;
  const H = 110;
  const padX = 8;
  const usable = W - padX * 2;
  const row0Y = 28;
  const row1Y = 50;
  const axisY = 82;

  const x = (p) => padX + p * usable;

  return (
    <Card className="col-span-2 bg-white p-3">
      <div className="bg-[#C5BDFB] rounded-[7px] px-3 py-2 flex items-center justify-between">
        <span className="font-syne text-[14px] font-bold text-black tracking-wide">
          La parentalité solo en France
        </span>
        <Burger />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-2" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fade-yellow" x1="0" x2="1">
            <stop offset="0" stopColor={YELLOW} />
            <stop offset="1" stopColor={YELLOW} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="fade-gray" x1="0" x2="1">
            <stop offset="0" stopColor={GRAY} />
            <stop offset="1" stopColor={GRAY} stopOpacity="0" />
          </linearGradient>
        </defs>

        {bars.map((b, i) => {
          const y = b.row === 0 ? row0Y : row1Y;
          const gradId = b.color === YELLOW ? "fade-yellow" : "fade-gray";
          return (
            <g key={i}>
              <rect
                x={x(b.from)}
                y={y - 1.5}
                width={x(b.to) - x(b.from)}
                height={3}
                fill={`url(#${gradId})`}
              />
              {b.dotStart && <CrossDot cx={x(b.from)} cy={y} fill={b.color} />}
              {b.dotEnd && <CrossDot cx={x(b.to)} cy={y} fill={b.color} />}
            </g>
          );
        })}

        {/* axis */}
        <line x1={padX} y1={axisY} x2={W - 4} y2={axisY} stroke="black" strokeWidth="2.2" />
        <polygon
          points={`${W - 8},${axisY - 6} ${W - 2},${axisY} ${W - 8},${axisY + 6}`}
          fill="black"
        />
        {[0.06, 0.28, 0.5, 0.72].map((p, i) => (
          <line
            key={i}
            x1={x(p)}
            y1={axisY - 4}
            x2={x(p)}
            y2={axisY + 4}
            stroke="black"
            strokeWidth="2.2"
          />
        ))}

        <text
          x={padX + 4}
          y={axisY + 18}
          fontFamily="Syne, sans-serif"
          fontWeight="600"
          fontSize="12"
          fill="black"
        >
          Juil.
        </text>
        <text
          x={W - 38}
          y={axisY + 18}
          fontFamily="Syne, sans-serif"
          fontWeight="600"
          fontSize="12"
          fill="black"
        >
          Août
        </text>
      </svg>
    </Card>
  );
}

function CrossDot({ cx, cy, fill }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="5" fill={fill} />
      <path
        d={`M${cx - 2.2},${cy - 2.2} L${cx + 2.2},${cy + 2.2} M${cx + 2.2},${cy - 2.2} L${cx - 2.2},${cy + 2.2}`}
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>
  );
}

/* ─── Widget : Articles en attente ──────────────────────────── */
function PendingWidget({ count = 3 }) {
  const bars = [
    { media: "of", days: 8, h: 110 },
    { media: "lm", days: 6, h: 80 },
    { media: "of", days: 3, h: 48 },
    { media: "rtl", days: 1, h: 22 },
  ];
  return (
    <Card className="bg-white overflow-hidden flex flex-col">
      <div className="flex">
        <div
          className="flex items-center justify-center"
          style={{
            width: 78,
            height: 64,
            background: YELLOW,
            borderRadius: "0 0 7px 0",
          }}
        >
          <span className="font-syne font-extrabold text-black text-[40px] leading-none">
            {count}
          </span>
        </div>
        <div className="flex-1 px-3 pt-2">
          <p className="font-syne font-bold text-[14px] text-black leading-tight">
            articles<br />en attente
          </p>
        </div>
      </div>
      <div
        className="px-2 pt-3 pb-2 flex items-end gap-1 flex-1 overflow-hidden"
        style={{ minHeight: 160 }}
      >
        {bars.map((b, i) => (
          <div
            key={i}
            className="flex-1 flex flex-col items-center justify-end relative min-w-0"
            style={{ height: "100%" }}
          >
            <MediaTagSmall media={b.media} />
            <div
              className="w-full flex items-end justify-center text-black font-syne font-bold text-[14px] pb-1"
              style={{
                background: YELLOW,
                height: b.h,
                borderRadius: "7px 7px 0 0",
                marginTop: 4,
              }}
            >
              {b.days}j
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function MediaTagSmall({ media }) {
  const m = MEDIA_STYLES[media];
  // version condensée pour les colonnes étroites du bar-chart
  const short = {
    of: "ouest f.",
    lm: "Le Monde",
    rtl: "RTL",
    fig: "LE FIGARO",
    llm: "LLDM",
  }[media];
  return (
    <div
      className="px-1 py-0.5 mb-1 text-center w-full"
      style={{
        background: m.bg,
        color: m.white ? "white" : "black",
        borderRadius: 3,
        fontFamily: m.serif ? "'Times New Roman', serif" : "system-ui, sans-serif",
        fontStyle: m.italic ? "italic" : "normal",
        fontWeight: 700,
        fontSize: 8,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        minWidth: 0,
      }}
    >
      {short}
    </div>
  );
}

/* ─── Widget : Fiches médias ────────────────────────────────── */
/* ─── Widget : Fiches médias (synthèse du carnet du Trieur) ─── */
function MediasWidget({ size = "S", onOpenMedia }) {
  const items = INITIAL_GROUPS.map((g) => ({ id: g.id, media: g.media }));
  // Couleur de remplissage du fond du widget = couleur du dernier média.
  // Comme ça les espaces inoccupés (en bas, ou les très légers coins
  // arrondis sur les bords) prennent une teinte cohérente avec la pile.
  const lastColor = items[items.length - 1]?.media.color || "#fff";

  return (
    <Card className="bg-white overflow-hidden flex flex-col h-full">
      <div className="bg-[#C5BDFB] px-3 py-2 flex items-center justify-between flex-shrink-0">
        <span className="font-syne text-[13px] font-bold text-black">
          Fiches médias
        </span>
        <Burger />
      </div>
      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ background: lastColor }}
      >
        <div className="flex flex-col">
          {items.map((it, i) => (
            <MediaIntercalaire
              key={it.id}
              media={it.media}
              mediaId={it.id}
              isFirst={i === 0}
              onClick={() => onOpenMedia && onOpenMedia(it.id, it.media)}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

/* Mini-intercalaire : silhouette tab + corps, coins bien arrondis,
 * empilage à la "classeur" (chevauchement de 60 %). Cliquable.
 */
function MediaIntercalaire({ media, mediaId, isFirst, onClick }) {
  const H = 52; // hauteur de la fiche complète (tab + corps)
  // Le viewBox a pour échelle 200×52 ; la silhouette a 8 px de rayon à chaque
  // coin et 8 px de courbe à la transition tab → corps.
  // bodyTopY = 18 → tab fait 18 px (35%), corps fait 34 px (65%).
  const path = `
    M 8 0
    L 76 0
    Q 82 0 85 4
    L 92 14
    Q 95 18 102 18
    L 192 18
    Q 200 18 200 26
    L 200 44
    Q 200 52 192 52
    L 8 52
    Q 0 52 0 44
    L 0 8
    Q 0 0 8 0
    Z
  `;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Voir la fiche média ${media.name}`}
      className="relative flex-shrink-0 transition-transform active:scale-[0.98] text-left"
      style={{
        height: H,
        // Chevauchement façon "classeur" : un peu d'air entre fiches —
        // chaque fiche remonte de 24 px sur la précédente, ce qui laisse
        // ~28 px de visible (la languette + un bon morceau du corps).
        marginTop: isFirst ? 0 : -24,
        cursor: "pointer",
        background: "transparent",
        border: 0,
        padding: 0,
        width: "100%",
        filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.18))",
      }}
    >
      <svg
        viewBox="0 0 200 52"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <path d={path} fill={media.color} />
      </svg>
      {/* Logo posé sur la languette (top-gauche) */}
      <div
        className="absolute flex items-center"
        style={{
          top: 0,
          left: 6,
          // hauteur de la languette en proportion (35 % de 52 px)
          height: "calc(18 / 52 * 100%)",
          width: "38%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            maxHeight: "100%",
            maxWidth: "100%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <MediaLogo
            kind={media.logoStyle}
            name={media.name}
            logoUrl={media.logoUrl}
            width={36}
          />
        </div>
      </div>
    </button>
  );
}

function MediaBand({ media, index }) {
  const m = MEDIA_STYLES[media];
  return (
    <div
      style={{
        background: m.bg,
        marginTop: index === 0 ? 0 : -6,
        clipPath:
          "polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 22px) 100%, 0 100%)",
        position: "relative",
        zIndex: 10 - index,
      }}
      className="flex items-center justify-center"
    >
      <span
        className="block py-3 px-2 text-center w-full"
        style={{
          color: m.white ? "white" : "black",
          fontFamily: m.serif
            ? "'Times New Roman', Georgia, serif"
            : "system-ui, Arial, sans-serif",
          fontStyle: m.italic ? "italic" : "normal",
          fontWeight: m.bold ? 900 : 700,
          fontSize: m.size,
          letterSpacing: media === "fig" ? "0.18em" : 0,
          lineHeight: 1,
        }}
      >
        {m.name}
      </span>
    </div>
  );
}

/* ─── Widget : Ajouter ──────────────────────────────────────── */
function AddWidget({ onClick }) {
  return (
    <Card
      as="button"
      onClick={onClick}
      className="brev-grid-light flex items-center justify-center w-full"
      style={{ minHeight: 220 }}
    >
      <svg width="48" height="48" viewBox="0 0 48 48">
        <path d="M24 8v32M8 24h32" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </Card>
  );
}

/* ─── Données paiements (partagées entre Revenue et Payments) ─── */
const REVENUE_PAID = [
  { amount: 420, media: "lm",  date: "02/08", label: "Reportage Brest" },
  { amount: 650, media: "of",  date: "08/08", label: "Enquête littoral" },
  { amount: 300, media: "rtl", date: "14/08", label: "Chronique éco" },
  { amount: 500, media: "llm", date: "21/08", label: "Portrait violoniste" },
  { amount: 1000, media: "fig", date: "27/08", label: "Dossier culture" },
];
const REVENUE_PENDING = [
  { amount: 100, media: "of",  due: "05/09", label: "Brève agriculture" },
  { amount: 235, media: "lm",  due: "12/09", label: "Tribune climat" },
  { amount: 500, media: "llm", due: "18/09", label: "Critique festival" },
  { amount: 180, media: "rtl", due: "25/09", label: "Édito radio" },
  { amount: 320, media: "fig", due: "30/09", label: "Reportage rentrée" },
  { amount: 75,  media: "of",  due: "—",     label: "Pige rapide" },
];

function fmtEUR(n) {
  return n.toLocaleString("fr-FR").replace(/ /g, " ") + " €";
}

/* ─── Widget : Revenus du mois (cliquable → modal détail) ─── */
function RevenueWidget({ size = "S" }) {
  const [open, setOpen] = useState(false);

  const totalPaid = REVENUE_PAID.reduce((s, p) => s + p.amount, 0);
  const totalPending = REVENUE_PENDING.reduce((s, p) => s + p.amount, 0);
  const bars = [14, 22, 18, 30, 24, 32, 28];
  const isLarge = size === "L";

  return (
    <>
      <Card
        as="button"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="bg-white overflow-hidden flex flex-col text-left w-full h-full"
        style={{ cursor: "pointer" }}
      >
        {/* Bandeau titre — même DA que PaymentsWidget */}
        <div className="bg-[#C5BDFB] px-3 py-2 text-center">
          <span className="font-syne text-[13px] font-bold text-black leading-tight block">
            revenus<br />du mois
          </span>
        </div>

        {/* Corps : montant en Cascadia, comparaison, sparkline */}
        <div className="flex-1 flex flex-col justify-between px-3 py-3">
          <div>
            <div
              className="font-bold text-black leading-none"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: isLarge ? 30 : 24,
                letterSpacing: -0.5,
              }}
            >
              {fmtEUR(totalPaid)}
            </div>
            <div
              className="mt-1 flex items-center gap-1.5"
              style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 10.5 }}
            >
              <span style={{ color: "#22C55E", fontWeight: 700 }}>↗ +18%</span>
              <span style={{ color: "#6B7280" }}>vs juillet</span>
            </div>
            <div
              className="mt-1"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 10.5,
                color: "#8C58FA",
                fontWeight: 700,
              }}
            >
              {fmtEUR(totalPending)} en attente
            </div>
          </div>

          {/* Sparkline */}
          <div className="mt-2 flex items-end gap-1" aria-hidden>
            {bars.map((h, i) => (
              <span
                key={i}
                className="flex-1"
                style={{
                  height: h * (isLarge ? 1.6 : 1.1),
                  background: i === bars.length - 1 ? "#8C58FA" : "#C5BDFB",
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        </div>
      </Card>

      {open && (
        <RevenueModal
          onClose={() => setOpen(false)}
          paid={REVENUE_PAID}
          pending={REVENUE_PENDING}
          totalPaid={totalPaid}
          totalPending={totalPending}
        />
      )}
    </>
  );
}

/* ─── Modal détail paiements (bottom sheet) ─── */
function RevenueModal({ onClose, paid, pending, totalPaid, totalPending }) {
  const [tab, setTab] = useState("paid");
  const rows = tab === "paid" ? paid : pending;
  const accent = tab === "paid" ? "#22C55E" : "#8C58FA";

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col justify-end"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.45)" }}
      />
      <div
        className="relative bg-white flex flex-col"
        style={{
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          maxHeight: "82vh",
          boxShadow: "0 -8px 32px rgba(0,0,0,0.25)",
        }}
      >
        {/* Poignée */}
        <div className="flex justify-center pt-2 pb-1">
          <span
            className="block rounded-full"
            style={{ width: 44, height: 4, background: "#D1D5DB" }}
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-2">
          <span className="w-9" />
          <h2 className="font-display text-[17px] font-bold text-black">
            Suivi des paiements
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        {/* Totaux côte à côte */}
        <div className="flex gap-2 px-4 mb-3">
          <button
            type="button"
            onClick={() => setTab("paid")}
            className="flex-1 px-3 py-3 text-left"
            style={{
              background: tab === "paid" ? "#F0FDF4" : "#F9FAFB",
              border: `2px solid ${tab === "paid" ? "#22C55E" : "transparent"}`,
              borderRadius: 12,
              transition: "all 150ms ease",
            }}
          >
            <div
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 10,
                color: "#6B7280",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              reçus
            </div>
            <div
              className="font-syne font-extrabold text-black mt-0.5"
              style={{ fontSize: 20, lineHeight: 1, fontFamily: "'Cascadia Code', monospace" }}
            >
              {fmtEUR(totalPaid)}
            </div>
            <div
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 10,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              {paid.length} pige{paid.length > 1 ? "s" : ""}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTab("pending")}
            className="flex-1 px-3 py-3 text-left"
            style={{
              background: tab === "pending" ? "#F5F3FF" : "#F9FAFB",
              border: `2px solid ${tab === "pending" ? "#8C58FA" : "transparent"}`,
              borderRadius: 12,
              transition: "all 150ms ease",
            }}
          >
            <div
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 10,
                color: "#6B7280",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              en attente
            </div>
            <div
              className="font-syne font-extrabold text-black mt-0.5"
              style={{ fontSize: 20, lineHeight: 1, fontFamily: "'Cascadia Code', monospace" }}
            >
              {fmtEUR(totalPending)}
            </div>
            <div
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 10,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              {pending.length} pige{pending.length > 1 ? "s" : ""}
            </div>
          </button>
        </div>

        {/* Liste détail */}
        <div className="overflow-y-auto px-4 pb-6">
          <div
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 11,
              color: "#6B7280",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginBottom: 8,
              paddingLeft: 4,
            }}
          >
            {tab === "paid" ? "Réglés en août" : "À recevoir"}
          </div>
          <div
            style={{
              border: "1px solid #E5E7EB",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {rows.map((r, i) => {
              const style = MEDIA_STYLES[r.media];
              return (
                <div
                  key={i}
                  className="flex items-center"
                  style={{
                    borderBottom:
                      i < rows.length - 1 ? "1px solid #F1F2F4" : "none",
                    minHeight: 56,
                  }}
                >
                  {/* Bandeau média avec vrai logo */}
                  <div
                    className="flex items-center justify-center px-2"
                    style={{
                      background: style.bg,
                      minWidth: 96,
                      alignSelf: "stretch",
                    }}
                  >
                    <MediaLogo
                      kind={style.kind}
                      name={style.name}
                      width={r.media === "lm" ? 72 : r.media === "of" ? 84 : r.media === "rtl" ? 52 : r.media === "fig" ? 72 : 80}
                    />
                  </div>

                  {/* Détail */}
                  <div className="flex-1 px-3 py-2 min-w-0">
                    <div
                      className="font-syne font-bold text-black truncate"
                      style={{ fontSize: 13 }}
                    >
                      {r.label}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 10.5,
                        color: "#6B7280",
                        marginTop: 1,
                      }}
                    >
                      {tab === "paid"
                        ? `payé le ${r.date}`
                        : r.due === "—"
                        ? "échéance non fixée"
                        : `échéance ${r.due}`}
                    </div>
                  </div>

                  {/* Montant */}
                  <div
                    className="pr-3 text-right"
                    style={{
                      fontFamily: "'Cascadia Code', monospace",
                      fontWeight: 700,
                      fontSize: 15,
                      color: accent,
                      minWidth: 70,
                    }}
                  >
                    {fmtEUR(r.amount)}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mt-4"
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 10.5,
              color: "#9CA3AF",
              textAlign: "center",
            }}
          >
            {tab === "paid"
              ? "Données indicatives — synchronise tes factures pour automatiser le suivi."
              : "Touche un montant pour relancer le média concerné."}
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarWidget({ size = "S" }) {
  const all = [
    { day: "MAR", date: "12", title: "Bouclage Le Monde", color: "#1E47C7" },
    { day: "VEN", date: "15", title: "Pitch RTL", color: "#D52A1F" },
    { day: "LUN", date: "18", title: "Reportage Brest", color: "#FFBD00" },
    { day: "MER", date: "20", title: "Interview Disclose", color: "#000" },
    { day: "VEN", date: "22", title: "Relance Ouest France", color: "#FF3333" },
  ];
  const items = all.slice(0, size === "M" ? 5 : 3);
  return (
    <Card className="bg-white overflow-hidden">
      <div className="bg-[#C5BDFB] px-3 py-2 text-center">
        <span className="font-syne text-[13px] font-bold text-black block">
          deadlines à venir
        </span>
      </div>
      <div className="divide-y divide-black/10">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
            <span
              className="flex flex-col items-center justify-center"
              style={{
                width: 38,
                background: it.color,
                color: "white",
                borderRadius: 6,
                paddingTop: 2,
                paddingBottom: 2,
              }}
            >
              <span
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                }}
              >
                {it.day}
              </span>
              <span
                className="font-syne font-extrabold"
                style={{ fontSize: 18, lineHeight: 1 }}
              >
                {it.date}
              </span>
            </span>
            <span
              className="flex-1 text-[12px] text-black truncate"
              style={{ fontFamily: "'Cascadia Code', monospace" }}
            >
              {it.title}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function MessagesWidget({ size = "S" }) {
  const all = [
    { name: "Charline MOISSON", text: "Bonjour Jade, j'ai vu que...", color: "#FCA5A5" },
    { name: "Lucas FISAUX", text: "Hey, des contacts chez Libé ?", color: "#7DD3FC" },
    { name: "Anna CHIROU", text: "Oui bien sûr je dois avoir ça...", color: "#C4B5FD" },
    { name: "Emilie MERQUAT", text: "Hello ! On s'était croisés...", color: "#FCD34D" },
  ];
  const msgs = all.slice(0, size === "M" ? 4 : 2);
  return (
    <Card className="bg-white p-3">
      <p className="font-syne font-bold text-[13px] text-black mb-2">
        Derniers messages
      </p>
      <div className="space-y-2">
        {msgs.map((m, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className="flex-shrink-0"
              style={{
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: m.color,
              }}
            />
            <div className="flex-1 min-w-0">
              <p
                className="text-[11px] truncate"
                style={{ fontFamily: "'Cascadia Code', monospace" }}
              >
                {m.name}
              </p>
              <p
                className="text-[10px] text-gray-500 truncate"
                style={{
                  fontFamily:
                    "'Hiragino Kaku Gothic ProN', sans-serif",
                }}
              >
                {m.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function StatsWidget() {
  return (
    <Card className="bg-white p-4">
      <p className="font-syne font-bold text-[12px] text-black/70 mb-2">
        Cette semaine
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="font-syne font-extrabold text-[24px] text-black leading-none">
            7
          </p>
          <p
            className="text-[10px] text-gray-500 mt-1"
            style={{ fontFamily: "'Cascadia Code', monospace" }}
          >
            pitches envoyés
          </p>
        </div>
        <div>
          <p
            className="font-syne font-extrabold text-[24px] leading-none"
            style={{ color: "#8C58FA" }}
          >
            3
          </p>
          <p
            className="text-[10px] text-gray-500 mt-1"
            style={{ fontFamily: "'Cascadia Code', monospace" }}
          >
            acceptés
          </p>
        </div>
      </div>
    </Card>
  );
}

function NotesWidget() {
  return (
    <Card className="bg-[#FFBD00] p-4">
      <p
        className="font-syne font-bold text-[11px] text-black/70 mb-1"
        style={{ textTransform: "uppercase", letterSpacing: "0.05em" }}
      >
        Mémo
      </p>
      <p
        className="text-black"
        style={{
          fontFamily: "'Hiragino Kaku Gothic ProN', sans-serif",
          fontSize: 13,
          lineHeight: 1.4,
        }}
      >
        Relancer Sophie SAUX sur le sujet "déserts médicaux" avant vendredi.
      </p>
    </Card>
  );
}

/* ─── Widget : Paiement en attente ──────────────────────────── */
function PaymentsWidget({ size = "S" }) {
  const all = [
    { amount: "100€", media: "of" },
    { amount: "235€", media: "lm" },
    { amount: "500€", media: "llm" },
    { amount: "180€", media: "rtl" },
    { amount: "320€", media: "fig" },
    { amount: "75€", media: "of" },
  ];
  // En M (taller) on montre plus de lignes
  const rows = all.slice(0, size === "M" ? 6 : 3);
  return (
    <Card className="bg-white overflow-hidden">
      <div className="bg-[#C5BDFB] px-3 py-2 text-center">
        <span className="font-syne text-[13px] font-bold text-black leading-tight block">
          paiement<br />en attente
        </span>
      </div>
      <div className="divide-y divide-black/15">
        {rows.map((r, i) => (
          <div key={i} className="flex h-[40px] items-stretch">
            <div className="flex-1 flex items-center justify-center font-syne font-bold text-[15px]">
              {r.amount}
            </div>
            <div
              className="flex-1 flex items-center justify-center px-2"
              style={{ background: MEDIA_STYLES[r.media].bg }}
            >
              <MediaLogo
                kind={MEDIA_STYLES[r.media].kind}
                name={MEDIA_STYLES[r.media].name}
                width={r.media === "lm" ? 70 : r.media === "of" ? 80 : r.media === "rtl" ? 50 : r.media === "fig" ? 70 : 80}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ─── Primitives ────────────────────────────────────────────── */
function Card({ as: As = "div", className = "", style, children, ...rest }) {
  return (
    <As className={`brev-card ${className}`} style={style} {...rest}>
      {children}
    </As>
  );
}

function Burger() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12">
      <path
        d="M0 1.2h18M0 6h18M0 10.8h18"
        stroke="black"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
 * Système de widgets modulaires
 *  - WIDGETS : registre des types disponibles (label, icône, render)
 *  - Chaque widget placé : { key, type, size }
 *  - Tailles : "S" (1×1), "L" (2×1), "M" (1×2), "XL" (2×2)
 *  - Mode édition : redimensionnement, suppression, ajout
 *  - Layout persisté en localStorage
 * ──────────────────────────────────────────────────────────── */

const SIZES = {
  S: { cols: 1, rows: 1, label: "1×1" },
  L: { cols: 2, rows: 1, label: "2×1" },
  M: { cols: 1, rows: 2, label: "1×2" },
  XL: { cols: 2, rows: 2, label: "2×2" },
};
const SIZE_CYCLE = ["S", "L", "M", "XL"]; // ordre du cycle au tap

/* Le champ `sizes` liste les tailles supportées par chaque widget.
 * Les widgets qui rendent mal en S/L/etc. ne les proposent pas.
 * Le cycle resize ne tape que dans cette liste. */
const WIDGETS = {
  timeline: {
    title: "Suivi de pige",
    desc: "Timeline des allers-retours sur un sujet en cours",
    defaultSize: "L",
    sizes: ["L", "XL"], // trop étroit en 1 col → restreint
    render: () => <TimelineWidget />,
  },
  pending: {
    title: "Articles en attente",
    desc: "Compteur + délai par média",
    defaultSize: "S",
    sizes: ["S", "M"],
    render: () => <PendingWidget count={3} />,
  },
  medias: {
    title: "Fiches médias",
    desc: "Tes fiches médias favorites en accès rapide",
    defaultSize: "S",
    sizes: ["S", "M", "L", "XL"],
    render: (size, ctx) => (
      <MediasWidget size={size} onOpenMedia={ctx?.openMedia} />
    ),
  },
  payments: {
    title: "Paiement en attente",
    desc: "Suivre les paiements pas encore reçus",
    defaultSize: "S",
    sizes: ["S", "M"],
    render: (size) => <PaymentsWidget size={size} />,
  },
  revenue: {
    title: "Revenus du mois",
    desc: "Total facturé + évolution + sparkline",
    defaultSize: "S",
    sizes: ["S", "L"],
    render: (size) => <RevenueWidget size={size} />,
  },
  calendar: {
    title: "Deadlines à venir",
    desc: "Tes prochaines échéances",
    defaultSize: "S",
    sizes: ["S", "M"],
    render: (size) => <CalendarWidget size={size} />,
  },
  messages: {
    title: "Derniers messages",
    desc: "Aperçu des dernières conversations",
    defaultSize: "S",
    sizes: ["S", "M"],
    render: (size) => <MessagesWidget size={size} />,
  },
  stats: {
    title: "Stats de la semaine",
    desc: "Pitches envoyés / acceptés",
    defaultSize: "S",
    sizes: ["S", "L"],
    render: () => <StatsWidget />,
  },
  notes: {
    title: "Mémo / note",
    desc: "Un post-it jaune en haut du dashboard",
    defaultSize: "L",
    sizes: ["S", "L", "M", "XL"],
    render: () => <NotesWidget />,
  },
};

const DEFAULT_LAYOUT = [
  { key: "w1", type: "timeline", size: "L" },
  { key: "w2", type: "pending", size: "S" },
  { key: "w3", type: "medias", size: "S" },
  { key: "w4", type: "payments", size: "S" },
  { key: "w5", type: "revenue", size: "S" },
];

const LAYOUT_KEY = "brev:dashLayout";
function loadLayout() {
  try {
    const raw = localStorage.getItem(LAYOUT_KEY);
    if (!raw) return DEFAULT_LAYOUT;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    /* */
  }
  return DEFAULT_LAYOUT;
}
function saveLayout(layout) {
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    /* */
  }
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function Dashboard({ navigate }) {
  const [layout, setLayout] = useState(loadLayout);
  const [editMode, setEditMode] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  // Contexte de navigation passé aux widgets (Fiches médias → Trieur)
  const widgetCtx = {
    openMedia: (mediaId) => {
      if (navigate) navigate("trieur", { openMedia: mediaId });
    },
  };

  useEffect(() => {
    saveLayout(layout);
  }, [layout]);

  const cycleSize = (key) =>
    setLayout((prev) =>
      prev.map((w) => {
        if (w.key !== key) return w;
        const def = WIDGETS[w.type];
        // On ne tourne que dans les tailles supportées par ce widget.
        const supported = def?.sizes || SIZE_CYCLE;
        const next =
          supported[(supported.indexOf(w.size) + 1) % supported.length] ||
          supported[0];
        return { ...w, size: next };
      })
    );
  const removeWidget = (key) =>
    setLayout((prev) => prev.filter((w) => w.key !== key));
  const addWidget = (type) => {
    const def = WIDGETS[type];
    if (!def) return;
    setLayout((prev) => [
      ...prev,
      { key: `w${Date.now()}`, type, size: def.defaultSize },
    ]);
    setLibraryOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Tableau de bord" />
      <div className="flex-1 brev-grid px-3 pt-4 pb-28 relative">
        {/* Grille 2 colonnes — chaque widget occupe cols/rows selon sa taille */}
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: "1fr 1fr",
            gridAutoRows: "minmax(140px, auto)",
          }}
        >
          {layout.map((w) => {
            const def = WIDGETS[w.type];
            if (!def) return null;
            // Si la taille en state n'est plus dans les sizes supportées
            // (ex. changement de spec), on la rabat sur la première supportée.
            const supported = def.sizes || SIZE_CYCLE;
            const size = supported.includes(w.size) ? w.size : supported[0];
            const s = SIZES[size] || SIZES.S;
            return (
              <WidgetCell
                key={w.key}
                editMode={editMode}
                cols={s.cols}
                rows={s.rows}
                onResize={
                  supported.length > 1 ? () => cycleSize(w.key) : undefined
                }
                onRemove={() => removeWidget(w.key)}
                sizeLabel={s.label}
              >
                {def.render(size, widgetCtx)}
              </WidgetCell>
            );
          })}
          {/* Tile "+" toujours visible en mode édition */}
          {editMode && (
            <WidgetCell editMode={false} cols={1} rows={1}>
              <AddWidget onClick={() => setLibraryOpen(true)} />
            </WidgetCell>
          )}
        </div>

        {/* FAB édition (en haut-droite de la zone) */}
        <button
          type="button"
          onClick={() => setEditMode((v) => !v)}
          className="absolute z-30 flex items-center justify-center transition-transform active:scale-95"
          style={{
            top: 10,
            right: 14,
            width: 44,
            height: 44,
            background: editMode ? "#8C58FA" : "white",
            color: editMode ? "white" : "black",
            borderRadius: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          }}
          aria-label={editMode ? "Terminer l'édition" : "Éditer le tableau de bord"}
        >
          {editMode ? <Check size={18} /> : <Pencil size={16} />}
        </button>
      </div>

      {libraryOpen && (
        <WidgetLibrary
          onClose={() => setLibraryOpen(false)}
          onPick={addWidget}
          placed={layout.map((w) => w.type)}
        />
      )}

      <Coachmark
        id="dashboard"
        position="bottom"
        title="Ton tableau de bord, à ta sauce"
        text="Touche le crayon en bas à droite pour passer en mode édition : tu peux ajouter, déplacer, redimensionner ou supprimer chaque widget."
      />
    </div>
  );
}

/* ─── Cellule de widget (gère taille, overlay edit) ───────── */
function WidgetCell({
  children,
  cols,
  rows,
  editMode,
  onResize,
  onRemove,
  sizeLabel,
}) {
  return (
    <div
      className="relative"
      style={{
        gridColumn: `span ${cols}`,
        gridRow: `span ${rows}`,
        minHeight: rows === 1 ? 140 : 280,
      }}
    >
      <div className="absolute inset-0 overflow-hidden">{children}</div>
      {editMode && (
        <>
          {/* Voile sombre léger pour signaler le mode édition */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "rgba(140,88,250,0.10)",
              borderRadius: 7,
              outline: "2px dashed rgba(255,255,255,0.85)",
              outlineOffset: -2,
            }}
          />
          {/* Bouton resize : cycle des tailles */}
          {onResize && (
            <button
              type="button"
              onClick={onResize}
              aria-label="Redimensionner"
              className="absolute flex items-center gap-1 px-2 py-1 transition-transform active:scale-95"
              style={{
                bottom: 6,
                right: 6,
                background: "white",
                borderRadius: 6,
                boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 11,
                fontWeight: 700,
                color: "#8C58FA",
                zIndex: 2,
              }}
            >
              <Maximize2 size={12} />
              {sizeLabel}
            </button>
          )}
          {/* Bouton supprimer */}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label="Supprimer ce widget"
              className="absolute flex items-center justify-center transition-transform active:scale-95"
              style={{
                top: 6,
                right: 6,
                width: 26,
                height: 26,
                background: "#EF4444",
                color: "white",
                borderRadius: 9999,
                boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                zIndex: 2,
              }}
            >
              <X size={14} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ─── Bibliothèque de widgets (bottom sheet) ─────────────── */
function WidgetLibrary({ onClose, onPick, placed }) {
  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col justify-end"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.45)" }}
      />
      <div
        className="relative bg-white flex flex-col"
        style={{
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          maxHeight: "82vh",
          boxShadow: "0 -8px 32px rgba(0,0,0,0.25)",
        }}
      >
        <div className="flex justify-center pt-2 pb-1">
          <span
            className="block rounded-full"
            style={{ width: 44, height: 4, background: "#D1D5DB" }}
          />
        </div>
        <div className="flex items-center justify-between px-5 pb-3">
          <span className="w-9" />
          <h2 className="font-display text-[17px] font-bold text-black">
            Ajouter un widget
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>
        <div className="overflow-y-auto px-4 pb-6">
          {Object.entries(WIDGETS).map(([type, def]) => {
            const already = placed.filter((t) => t === type).length;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onPick(type)}
                className="w-full flex items-center gap-3 py-3 text-left border-b border-gray-100 last:border-b-0 transition-colors hover:bg-gray-50 active:bg-gray-100"
              >
                <span
                  className="flex-shrink-0 flex items-center justify-center"
                  style={{
                    width: 40,
                    height: 40,
                    background: "#C5BDFB",
                    borderRadius: 7,
                  }}
                >
                  <WidgetIcon type={type} />
                </span>
                <span className="flex-1 min-w-0">
                  <span
                    className="block font-syne font-bold text-[14px] text-black"
                    style={{ lineHeight: 1.2 }}
                  >
                    {def.title}
                  </span>
                  <span
                    className="block text-[11px] text-gray-500 truncate"
                    style={{ fontFamily: "'Cascadia Code', monospace" }}
                  >
                    {def.desc}
                  </span>
                </span>
                {already > 0 && (
                  <span
                    className="text-[11px] px-2 py-0.5"
                    style={{
                      background: "#F3F4F6",
                      borderRadius: 9999,
                      fontFamily: "'Cascadia Code', monospace",
                      color: "#6B7280",
                    }}
                  >
                    déjà ×{already}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function WidgetIcon({ type }) {
  // Pictogrammes simples (4 carrés / barres / etc.)
  const common = { width: 18, height: 18, fill: "#8C58FA" };
  switch (type) {
    case "revenue":
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <rect x="2" y="10" width="3" height="6" rx="1" />
          <rect x="7" y="6" width="3" height="10" rx="1" />
          <rect x="12" y="2" width="3" height="14" rx="1" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <rect x="2" y="3" width="14" height="13" rx="2" fill="none" stroke="#8C58FA" strokeWidth="1.6" />
          <line x1="2" y1="7" x2="16" y2="7" stroke="#8C58FA" strokeWidth="1.6" />
          <line x1="6" y1="1" x2="6" y2="4" stroke="#8C58FA" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="12" y1="1" x2="12" y2="4" stroke="#8C58FA" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "messages":
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <path d="M2 4a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H7l-4 3v-3a2 2 0 01-1-2V4z" fill="#8C58FA" />
        </svg>
      );
    case "stats":
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <circle cx="9" cy="9" r="6" fill="none" stroke="#8C58FA" strokeWidth="1.6" />
          <path d="M9 3v6l4 2" stroke="#8C58FA" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "notes":
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <rect x="3" y="2" width="12" height="14" rx="2" fill="#FFBD00" />
          <line x1="5" y1="6" x2="13" y2="6" stroke="black" strokeWidth="1.2" />
          <line x1="5" y1="9" x2="13" y2="9" stroke="black" strokeWidth="1.2" />
          <line x1="5" y1="12" x2="10" y2="12" stroke="black" strokeWidth="1.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 18 18" {...common}>
          <rect x="2" y="2" width="6" height="6" rx="1.5" />
          <rect x="10" y="2" width="6" height="6" rx="1.5" />
          <rect x="2" y="10" width="6" height="6" rx="1.5" />
          <rect x="10" y="10" width="6" height="6" rx="1.5" />
        </svg>
      );
  }
}
