import { useMemo, useState } from "react";
import { Search, Sliders } from "lucide-react";
import Header from "../components/Header";
import Coachmark from "../components/Coachmark";
import { INITIAL_GROUPS, MediaLogo } from "./Trieur";

/* ────────────────────────────────────────────────────────────
 * SUIVIS — data-design heatmap
 *  • Lignes  : thèmes journalistiques
 *  • Colonnes: rédacteur·rices du carnet (scroll horizontal)
 *  • Chaque cellule : un carré dont
 *      - la taille reflète le nombre de propositions envoyées (0–10)
 *      - la couleur reflète le ratio d'acceptation (jaune → violet)
 * ──────────────────────────────────────────────────────────── */

// Thèmes fixes (lignes)
const THEMES = [
  "Société",
  "Politique",
  "Économie",
  "Écologie",
  "Santé",
  "Science",
  "Culture",
  "Internat.",
  "Sport",
  "Territoire",
  "Médias",
  "Autres",
];

// Palette : violet (positif) ↔ jaune (négatif)
const COLOR_POS = { r: 140, g: 88, b: 250 }; // #8C58FA
const COLOR_NEG = { r: 255, g: 207, b: 51 }; // #FFCF33

function mixColor(ratio) {
  const r = Math.round(COLOR_NEG.r + (COLOR_POS.r - COLOR_NEG.r) * ratio);
  const g = Math.round(COLOR_NEG.g + (COLOR_POS.g - COLOR_NEG.g) * ratio);
  const b = Math.round(COLOR_NEG.b + (COLOR_POS.b - COLOR_NEG.b) * ratio);
  return `rgb(${r}, ${g}, ${b})`;
}

// Taille du carré dans la cellule (entre 18% et 70% du min côté)
function squareSize(count, cellSize) {
  if (count <= 0) return 0;
  const capped = Math.min(count, 10);
  const minPct = 0.18;
  const maxPct = 0.7;
  const pct = minPct + (capped / 10) * (maxPct - minPct);
  return Math.round(cellSize * pct);
}

// Dataset mock : pour chaque rédacteur, un objet {theme → {count, posRatio}}
// PRNG seedé sur l'id pour rester stable d'un render à l'autre.
function makeMockStats(seedStr) {
  let seed = 0;
  for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const stats = {};
  for (const t of THEMES) {
    if (rand() < 0.4) {
      stats[t] = { count: 0, posRatio: 0 };
      continue;
    }
    const count = Math.max(1, Math.floor(Math.pow(rand(), 1.5) * 11));
    const posRatio = rand();
    stats[t] = { count, posRatio };
  }
  return stats;
}

// Liste plate des rédacteurs du carnet (mock initial)
function getAllRedacteurs() {
  const list = [];
  for (const g of INITIAL_GROUPS) {
    for (const c of g.contacts) {
      const id = `${g.id}-${c.prenom}-${c.nom}`;
      list.push({
        id,
        prenom: c.prenom,
        nom: c.nom,
        mediaId: g.id,
        mediaName: g.media.name,
        mediaColor: g.media.color,
        mediaLogoStyle: g.media.logoStyle,
        mediaLogoUrl: g.media.logoUrl,
        stats: makeMockStats(id),
      });
    }
  }
  return list;
}

// Génère un historique ordonné de N propositions (booléens accept/refus)
// pour atteindre approximativement le ratio donné.
function makeHistorySeq(seedStr, count, posRatio) {
  if (count <= 0) return [];
  let seed = 0;
  for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const targetPos = Math.round(count * posRatio);
  // On crée une liste avec le bon nombre de bool et on shuffle
  const arr = [];
  for (let i = 0; i < targetPos; i++) arr.push(true);
  for (let i = targetPos; i < count; i++) arr.push(false);
  // Fisher-Yates avec notre PRNG seedé
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Regroupe les rédacteurs par média et agrège les stats par thème.
// On somme les compteurs et on fait une moyenne pondérée du ratio.
function groupByMedia(redacs) {
  const groups = new Map();
  for (const r of redacs) {
    if (!groups.has(r.mediaId)) {
      groups.set(r.mediaId, {
        id: r.mediaId,
        mediaName: r.mediaName,
        mediaColor: r.mediaColor,
        mediaLogoStyle: r.mediaLogoStyle,
        mediaLogoUrl: r.mediaLogoUrl,
        members: [],
      });
    }
    groups.get(r.mediaId).members.push(r);
  }
  return Array.from(groups.values()).map((g) => {
    const stats = {};
    for (const t of THEMES) {
      let totalCount = 0;
      let weightedPos = 0;
      const fullHistory = [];
      for (const m of g.members) {
        const s = m.stats[t] || { count: 0, posRatio: 0 };
        totalCount += s.count;
        weightedPos += s.count * s.posRatio;
        // pour l'historique : on concatène les séquences individuelles
        const seq = makeHistorySeq(`${m.id}-${t}`, s.count, s.posRatio);
        fullHistory.push(...seq);
      }
      stats[t] = {
        count: totalCount,
        posRatio: totalCount > 0 ? weightedPos / totalCount : 0,
        history: fullHistory,
      };
    }
    return {
      id: g.id,
      mediaName: g.mediaName,
      mediaColor: g.mediaColor,
      mediaLogoStyle: g.mediaLogoStyle,
      mediaLogoUrl: g.mediaLogoUrl,
      memberCount: g.members.length,
      stats,
    };
  });
}

/* ─── Composant principal ───────────────────────────────── */
export default function Suivi() {
  const allRedacs = useMemo(() => getAllRedacteurs(), []);
  const mediaGroups = useMemo(() => groupByMedia(allRedacs), [allRedacs]);

  // Mode d'affichage : "avg" / "history"
  const [viewMode, setViewMode] = useState("avg");

  // Médias dont on a déplié les rédacteurs individuels
  const [expandedMedias, setExpandedMedias] = useState(() => new Set());
  const toggleExpand = (mediaId) =>
    setExpandedMedias((prev) => {
      const next = new Set(prev);
      if (next.has(mediaId)) next.delete(mediaId);
      else next.add(mediaId);
      return next;
    });

  // Construit la liste des colonnes à afficher : pour chaque média,
  // soit une colonne agrégée, soit N colonnes (une par rédacteur)
  // si l'utilisateur a déplié.
  const columns = useMemo(() => {
    const cols = [];
    for (const m of mediaGroups) {
      const isExpanded = expandedMedias.has(m.id);
      if (!isExpanded) {
        cols.push({
          key: `m-${m.id}`,
          kind: "media",
          mediaId: m.id,
          mediaName: m.mediaName,
          mediaColor: m.mediaColor,
          mediaLogoStyle: m.mediaLogoStyle,
          mediaLogoUrl: m.mediaLogoUrl,
          memberCount: m.memberCount,
          stats: m.stats,
        });
      } else {
        // Trouve les rédacteurs membres dans la liste plate
        const members = allRedacs.filter((r) => r.mediaId === m.id);
        members.forEach((r, idx) => {
          // Construit un objet stats individuel + ajoute history pour
          // le mode historique (sur les stats individuelles)
          const stats = {};
          for (const t of THEMES) {
            const s = r.stats[t] || { count: 0, posRatio: 0 };
            stats[t] = {
              count: s.count,
              posRatio: s.posRatio,
              history: makeHistorySeq(`${r.id}-${t}`, s.count, s.posRatio),
            };
          }
          cols.push({
            key: `r-${r.id}`,
            kind: "redac",
            mediaId: m.id,
            mediaName: m.mediaName,
            mediaColor: m.mediaColor,
            mediaLogoStyle: m.mediaLogoStyle,
            mediaLogoUrl: m.mediaLogoUrl,
            prenom: r.prenom,
            nom: r.nom,
            stats,
            // marqueurs pour grouper visuellement les colonnes d'un même média
            isFirstOfMedia: idx === 0,
            isLastOfMedia: idx === members.length - 1,
          });
        });
      }
    }
    return cols;
  }, [mediaGroups, expandedMedias, allRedacs]);

  // Dimensions de la grille
  const CELL_W = 110;
  const CELL_H = 60;
  const LEFT_W = 92;
  const HEADER_H = 80;

  return (
    <div className="flex flex-col" style={{ height: "100svh" }}>
      <Header title="Suivis" />

      {/* Wrapper : un seul container scrollable horizontalement + verticalement.
          Les en-têtes (top + left) restent collés grâce à position: sticky. */}
      <div className="flex-1 relative overflow-hidden bg-[#F3F4F6]">
        <div
          className="absolute inset-0 overflow-auto"
          style={{ paddingBottom: 100 }}
        >
          <div style={{ display: "inline-block", minWidth: "100%" }}>
            {/* ─── Première ligne : icône + en-têtes rédacteurs (sticky top) ─── */}
            <div className="flex" style={{ position: "sticky", top: 0, zIndex: 20 }}>
              {/* Coin haut-gauche : bouton menu (sticky en haut-gauche) */}
              <div
                className="flex-shrink-0 flex items-center justify-center bg-white"
                style={{
                  width: LEFT_W,
                  height: HEADER_H,
                  position: "sticky",
                  left: 0,
                  zIndex: 30,
                  borderBottom: "1px solid #E5E7EB",
                  borderRight: "1px solid #E5E7EB",
                }}
              >
                <button
                  type="button"
                  aria-label="Trier"
                  className="flex items-center justify-center"
                  style={{
                    width: 48,
                    height: 48,
                    background: "white",
                    borderRadius: 12,
                    boxShadow: "0 4px 12px rgba(108, 99, 255, 0.18)",
                  }}
                >
                  <Sliders size={20} className="text-black" />
                </button>
              </div>
              {/* En-têtes : agrégat par média, ou rédacteurs individuels
                  pour les médias dépliés. */}
              {columns.map((col) =>
                col.kind === "media" ? (
                  <MediaHeader
                    key={col.key}
                    media={col}
                    width={CELL_W}
                    height={HEADER_H}
                    expanded={false}
                    onClick={() => toggleExpand(col.mediaId)}
                  />
                ) : (
                  <RedacHeader
                    key={col.key}
                    redac={col}
                    width={CELL_W}
                    height={HEADER_H}
                    isFirstOfMedia={col.isFirstOfMedia}
                    isLastOfMedia={col.isLastOfMedia}
                    onClick={() => toggleExpand(col.mediaId)}
                  />
                )
              )}
            </div>

            {/* ─── Corps : pour chaque thème, une ligne de cellules ─── */}
            {THEMES.map((theme, ti) => (
              <div key={theme} className="flex">
                {/* Label thème (sticky à gauche) */}
                <div
                  className="flex-shrink-0 flex items-center justify-center bg-white"
                  style={{
                    width: LEFT_W,
                    height: CELL_H,
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    borderBottom: "1px solid #E5E7EB",
                    borderRight: "1px solid #E5E7EB",
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "black",
                    letterSpacing: "0.02em",
                  }}
                >
                  {theme.toUpperCase()}
                </div>
                {/* Cellules : une par colonne (média agrégé ou rédacteur) */}
                {columns.map((col) => {
                  const s = col.stats[theme] || {
                    count: 0,
                    posRatio: 0,
                    history: [],
                  };
                  return (
                    <Cell
                      key={col.key + "-" + theme}
                      width={CELL_W}
                      height={CELL_H}
                      count={s.count}
                      posRatio={s.posRatio}
                      history={s.history}
                      mode={viewMode}
                      isLastRow={ti === THEMES.length - 1}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Floating action buttons en bas-droite (au-dessus de la bottom nav) */}
        <div
          className="absolute flex flex-col gap-3 z-50"
          style={{ bottom: 90, right: 14 }}
        >
          <button
            type="button"
            aria-label={
              viewMode === "history"
                ? "Mode moyenne"
                : "Mode historique"
            }
            onClick={() =>
              setViewMode((v) => (v === "history" ? "avg" : "history"))
            }
            className="flex items-center justify-center transition-transform active:scale-95"
            style={{
              width: 52,
              height: 52,
              background: viewMode === "history" ? "#8C58FA" : "white",
              borderRadius: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
              color: viewMode === "history" ? "white" : "black",
            }}
          >
            {viewMode === "history" ? (
              // 3 barres = pictogramme historique
              <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor">
                <rect x="2" y="6" width="4" height="14" rx="1" />
                <rect x="9" y="2" width="4" height="18" rx="1" />
                <rect x="16" y="10" width="4" height="10" rx="1" />
              </svg>
            ) : (
              // carré = pictogramme moyenne
              <span
                style={{
                  width: 22,
                  height: 22,
                  background: "#8C58FA",
                  borderRadius: 5,
                }}
              />
            )}
          </button>
          <button
            type="button"
            aria-label="Rechercher"
            className="flex items-center justify-center transition-transform active:scale-95"
            style={{
              width: 52,
              height: 52,
              background: "white",
              borderRadius: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
            }}
          >
            <Search size={20} className="text-black" />
          </button>
        </div>

      </div>

      <Coachmark
        id="suivi"
        position="bottom"
        title="Vue d'ensemble de tes propositions"
        text="Chaque case croise un thème (lignes) et un média (colonnes). Plus c'est vert, mieux tu y passes ; plus c'est rouge, plus tu y as essuyé des refus. Touche un média pour voir le détail par rédacteur."
      />
    </div>
  );
}

/* ─── En-tête d'une colonne MÉDIA (regroupe tous ses rédacteurs) ── */
function MediaHeader({ media, width, height, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-shrink-0 flex flex-col items-center bg-white transition-colors hover:bg-gray-50 active:bg-gray-100"
      style={{
        width,
        height,
        borderBottom: "1px solid #E5E7EB",
        borderRight: "1px solid #E5E7EB",
        cursor: "pointer",
      }}
      aria-label={`Déplier les rédacteurs de ${media.mediaName}`}
    >
      <div
        className="w-full flex items-center justify-center px-1"
        style={{
          height: 34,
          background: media.mediaColor,
        }}
      >
        <MediaLogo
          kind={media.mediaLogoStyle}
          name={media.mediaName}
          logoUrl={media.mediaLogoUrl}
          width={media.mediaLogoStyle === "lm" || media.mediaLogoStyle === "fig" ? 70 : media.mediaLogoStyle === "of" ? 80 : media.mediaLogoStyle === "rtl" ? 46 : 78}
        />
      </div>
      <div
        className="flex-1 flex items-center justify-center gap-1 px-2 text-center"
        style={{ lineHeight: 1.1 }}
      >
        <span
          className="text-black"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 11,
            color: "#374151",
          }}
        >
          {media.memberCount} rédac.
        </span>
        <ChevronDown />
      </div>
    </button>
  );
}

/* ─── En-tête d'une colonne rédacteur individuel ─────── */
function RedacHeader({ redac, width, height, isFirstOfMedia, isLastOfMedia, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-shrink-0 flex flex-col items-center bg-white transition-colors hover:bg-gray-50 active:bg-gray-100"
      style={{
        width,
        height,
        borderBottom: "1px solid #E5E7EB",
        // bord droit plus marqué entre médias différents
        borderRight: isLastOfMedia ? "1px solid #E5E7EB" : "1px dashed #E5E7EB",
        cursor: "pointer",
      }}
      aria-label={`Replier les rédacteurs de ${redac.mediaName}`}
    >
      <div
        className="w-full flex items-center justify-center relative px-1"
        style={{
          height: 34,
          background: redac.mediaColor,
        }}
      >
        {/* le logo du média n'apparaît qu'au-dessus du 1er rédacteur,
            les suivants ont juste la bande couleur (groupe visuel) */}
        {isFirstOfMedia ? (
          <MediaLogo
            kind={redac.mediaLogoStyle}
            name={redac.mediaName}
            logoUrl={redac.mediaLogoUrl}
            width={redac.mediaLogoStyle === "lm" || redac.mediaLogoStyle === "fig" ? 60 : redac.mediaLogoStyle === "of" ? 70 : redac.mediaLogoStyle === "rtl" ? 40 : 70}
          />
        ) : (
          <span style={{ opacity: 0 }}>·</span>
        )}
        {isFirstOfMedia && (
          <ChevronUp style={{ position: "absolute", right: 4, opacity: 0.85 }} />
        )}
      </div>
      <div
        className="flex-1 flex flex-col items-center justify-center px-1 text-center"
        style={{ lineHeight: 1.05 }}
      >
        <span
          className="text-black"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 11,
          }}
        >
          {redac.prenom}
        </span>
        <span
          className="text-black"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 12,
            fontWeight: 700,
            marginTop: 1,
          }}
        >
          {redac.nom}
        </span>
      </div>
    </button>
  );
}

function ChevronDown(props) {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" {...props}>
      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function ChevronUp(props) {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="white" {...props}>
      <path d="M2 8l4-4 4 4" stroke="white" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MediaLabel({ name }) {
  const short = name.length > 16 ? name.slice(0, 14) + "…" : name;
  return <span>{short}</span>;
}

/* ─── Cellule : selon le mode, carré moyenne OU barres historique ── */
function Cell({ width, height, count, posRatio, history, mode, isLastRow }) {
  return (
    <div
      className="flex-shrink-0 flex items-center justify-center bg-white px-1"
      style={{
        width,
        height,
        borderRight: "1px dashed #E5E7EB",
        borderBottom: isLastRow ? "none" : "1px dashed #E5E7EB",
      }}
    >
      {count > 0 &&
        (mode === "history" ? (
          <HistoryBars history={history} maxW={width - 12} maxH={height - 14} />
        ) : (
          <AvgSquare count={count} posRatio={posRatio} cellSize={Math.min(width, height)} />
        ))}
    </div>
  );
}

function AvgSquare({ count, posRatio, cellSize }) {
  const size = squareSize(count, cellSize);
  const color = mixColor(posRatio);
  return (
    <span
      aria-label={`${count} propositions, ${Math.round(posRatio * 100)}% positives`}
      title={`${count} propositions · ${Math.round(posRatio * 100)}% positives`}
      style={{
        width: size,
        height: size,
        background: color,
        borderRadius: 4,
        display: "block",
        transition: "background 200ms ease, width 200ms ease, height 200ms ease",
      }}
    />
  );
}

// Barres chronologiques : une barre par proposition, violette ou jaune.
function HistoryBars({ history, maxW, maxH }) {
  // Largeur de chaque barre + gap, ajustée pour rentrer dans maxW.
  const n = history.length;
  if (n === 0) return null;
  // bar width ≈ 4 px, gap 2 px → besoin = n * 6 - 2
  let gap = 2;
  let bar = 4;
  while ((bar + gap) * n - gap > maxW && bar > 2) {
    bar -= 0.5;
  }
  // si toujours trop large, on réduit le gap
  while ((bar + gap) * n - gap > maxW && gap > 1) {
    gap -= 0.5;
  }
  const totalW = (bar + gap) * n - gap;
  return (
    <div
      className="flex items-end"
      style={{
        gap,
        height: maxH,
        width: totalW,
        maxWidth: maxW,
      }}
      aria-label={`${n} propositions, ${history.filter(Boolean).length} positives`}
    >
      {history.map((ok, i) => (
        <span
          key={i}
          style={{
            width: bar,
            height: maxH,
            background: ok ? "#8C58FA" : "#FFCF33",
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Légende compacte ───────────────────────────────── */
function Legend() {
  return (
    <div
      className="absolute left-3"
      style={{
        bottom: 90,
        background: "white",
        borderRadius: 8,
        padding: "8px 10px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        maxWidth: 200,
      }}
    >
      <p
        className="text-[10px] text-gray-500 mb-1"
        style={{ fontFamily: "'Cascadia Code', monospace" }}
      >
        Taille = volume · Couleur = retour
      </p>
      <div className="flex items-center gap-1">
        {[0.0, 0.25, 0.5, 0.75, 1.0].map((r) => (
          <span
            key={r}
            style={{
              width: 14,
              height: 14,
              background: mixColor(r),
              borderRadius: 3,
            }}
          />
        ))}
      </div>
      <div
        className="flex justify-between mt-1 text-[9px] text-gray-500"
        style={{ fontFamily: "'Cascadia Code', monospace" }}
      >
        <span>refus</span>
        <span>accept.</span>
      </div>
    </div>
  );
}
