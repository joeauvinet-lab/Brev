import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Paperclip, X } from "lucide-react";
import Header from "../components/Header";
import Coachmark from "../components/Coachmark";
import { INITIAL_GROUPS } from "./Trieur";

/* ────────────────────────────────────────────────────────────
 * Messagerie
 *  - Vue par défaut : liste des conversations en cours
 *  - Click sur une conversation → vue chat individuelle
 *  - Navigation : `params.openContact` (id) permet d'ouvrir
 *    directement une conversation depuis une autre page
 *    (ex. bouton « CONTACTER » sur la carte). Si la conversation
 *    n'existe pas encore, on la crée à la volée.
 * ──────────────────────────────────────────────────────────── */

// Couleur d'avatar dérivée de manière stable du nom
const AVATAR_COLORS = [
  "#FCA5A5",
  "#FCD34D",
  "#86EFAC",
  "#7DD3FC",
  "#C4B5FD",
  "#F9A8D4",
  "#FDBA74",
  "#A7F3D0",
];
const colorFromName = (name = "") => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};
const initialsOf = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const ME = "Sophie SAUX";

// Liste plate des contacts du carnet pour la sélection lors du partage.
// On part de INITIAL_GROUPS (snapshot du Trieur) — quand le backend
// arrivera, il faudra utiliser le carnet vivant.
function flatContacts() {
  const list = [];
  for (const g of INITIAL_GROUPS) {
    for (const c of g.contacts) {
      list.push({ ...c, mediaId: g.id, mediaName: g.media.name, mediaColor: g.media.color });
    }
  }
  return list;
}

// Quand on partage une fiche, on copie les infos partageables et on
// EXCLUT l'historique des piges + les stats avancées (themes, pigesTotal)
// + les notes personnelles. Ces données sont individualisées par pigiste.
function pickShareableFiche(contact, mediaName, mediaColor, mediaId) {
  const d = contact.details || {};
  return {
    prenom: contact.prenom,
    nom: contact.nom,
    fonction: contact.fonction,
    email: contact.email,
    tel: contact.tel,
    type: d.type, // presse écrite, radio, etc.
    secteur: d.secteur,
    mediaId,
    mediaName,
    mediaColor,
    // ⛔ exclus : pigesTotal, themes (stats), notes (perso), historique
  };
}

// Conversations mock — à remplacer par un backend plus tard.
const CONVERSATIONS_INIT = [
  {
    id: "charline-moisson",
    name: "Charline MOISSON",
    unread: true,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Bonjour Jade, j'ai vu que tu habitais toi aussi au Mans. Serais-tu disponibles dans le coin la semaine prochaine ?",
      },
    ],
  },
  {
    id: "lucas-fisaux",
    name: "Lucas FISAUX",
    unread: true,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Hey jade, comment vas-tu ? Aurais-tu des contacts chez Liberation ? Je suis en train de réfléchir à un article sur le procès libyen en appel de Nicolas Sarkozy, et je pense qu'il pourrait les intéresser !",
      },
      {
        id: 2,
        from: "me",
        texte:
          "Hello, Lucas. Yes, j'ai ça ! Je t'envoie ci-joint l'une de mes rédac'cheffes de mes contacts. Je pense qu'elle pourrait être intéressée par ton sujet.",
      },
    ],
  },
  {
    id: "anna-chirou",
    name: "Anna CHIROU",
    unread: false,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Oui bien sûr je dois avoir ça pour toi, je pense que cela peut intéresser Greg MASSET, je t'envoie son contact dès que possible.",
      },
    ],
  },
  {
    id: "emilie-merquat",
    name: "Emilie MERQUAT",
    unread: false,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Hello ! On s'était croisés au festival de presse de Metz l'an dernier je crois. Je me lance sur un nouveau sujet et j'aurais besoin de tes lumières.",
      },
    ],
  },
  {
    id: "louis-leroux",
    name: "Louis LEROUX",
    unread: false,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Salut, je vois que tu bosses souvent avec Ouest France. J'ai un sujet sur les déserts médicaux du Cotentin, tu connaîtrais quelqu'un à recommander ?",
      },
    ],
  },
  {
    id: "mathis-aubin",
    name: "Mathis AUBIN",
    unread: false,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Salut, je travaille en ce moment sur un sujet autour des tiny houses illégales en zone agricole. Tu aurais des contacts en Anjou ?",
      },
    ],
  },
  {
    id: "mickael-coriton",
    name: "Mickael CORITON",
    unread: false,
    messages: [
      {
        id: 1,
        from: "them",
        texte:
          "Hello, je te transfère la fiche de Julien Marchand, rédac chef adjoint Société chez Médiacités. Bon courage avec ton dossier !",
      },
    ],
  },
];

/* ─── Avatar : pastille colorée avec initiales ─────────────── */
function Avatar({ name, size = 56 }) {
  return (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: "9999px",
        background: colorFromName(name),
      }}
    >
      <span
        style={{
          fontFamily: "'Cascadia Code', monospace",
          fontWeight: 700,
          fontSize: Math.round(size * 0.34),
          color: "rgba(0,0,0,0.65)",
        }}
      >
        {initialsOf(name)}
      </span>
    </div>
  );
}

/* ─── Tuile conversation (liste) ───────────────────────────── */
function ConversationTile({ conv, onClick }) {
  const last = conv.messages[conv.messages.length - 1];
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-start gap-3 bg-white p-3 text-left transition-transform active:scale-[0.98]"
      style={{
        borderRadius: 12,
        boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
        position: "relative",
      }}
    >
      <Avatar name={conv.name} />
      <div className="flex-1 min-w-0">
        <p
          className="text-[16px] text-black mb-1"
          style={{
            // Nom du pigiste : Cascadia Code (monospace caractéristique)
            fontFamily: "'Cascadia Code', 'Cascadia Mono', ui-monospace, monospace",
            fontWeight: 400,
            lineHeight: 1.1,
          }}
        >
          {prettyName(conv.name)}
        </p>
        <p
          className="text-[13px] text-gray-700"
          style={{
            // Corps : Hiragino Kaku Gothic Pro (texte courant)
            fontFamily:
              "'Hiragino Kaku Gothic ProN', 'Hiragino Sans', -apple-system, system-ui, sans-serif",
            lineHeight: 1.4,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {last ? (last.from === "me" ? "Vous : " : "") + last.texte : "—"}
        </p>
      </div>
      {conv.unread && (
        <span
          aria-label="non lu"
          className="absolute"
          style={{
            top: 10,
            right: 10,
            width: 10,
            height: 10,
            background: "#3B82F6",
            borderRadius: "9999px",
          }}
        />
      )}
    </button>
  );
}

// Mise en forme "Prénom **NOM**" avec NOM en gras Syne
function prettyName(full) {
  const parts = full.split(/\s+/);
  if (parts.length < 2) return full;
  const first = parts.slice(0, parts.length - 1).join(" ");
  const last = parts[parts.length - 1];
  return (
    <>
      {first}{" "}
      <span style={{ fontWeight: 800 }}>{last}</span>
    </>
  );
}

/* ─── Vue chat individuelle ────────────────────────────────── */
function ChatView({ conv, onBack, onSend, prefillFiche, onPrefillConsumed }) {
  const [input, setInput] = useState("");
  const [draftFiche, setDraftFiche] = useState(null); // fiche en attente d'envoi
  const [pickerOpen, setPickerOpen] = useState(false);

  // Si une fiche est pré-attachée (depuis le mode partage du Trieur),
  // on l'installe comme brouillon à l'ouverture de la conversation.
  useEffect(() => {
    if (prefillFiche && !draftFiche) {
      setDraftFiche(prefillFiche);
      if (onPrefillConsumed) onPrefillConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillFiche]);

  const send = () => {
    const t = input.trim();
    if (!t && !draftFiche) return;
    onSend(conv.id, t, draftFiche);
    setInput("");
    setDraftFiche(null);
  };

  return (
    <div className="flex flex-col" style={{ height: "100svh" }}>
      {/* Header — back + nom du destinataire */}
      <div className="sticky top-0 z-50 flex items-center gap-3 px-4 pt-12 pb-3 bg-white">
        <button
          onClick={onBack}
          aria-label="Retour"
          className="w-11 h-11 rounded-full border-[2px] border-black flex items-center justify-center"
        >
          <ArrowLeft size={22} strokeWidth={2.2} />
        </button>
        <h1 className="flex-1 font-display text-[17px] font-bold text-black tracking-wide truncate">
          {conv.name}
        </h1>
      </div>

      {/* Zone messages */}
      <div className="flex-1 grid-bg overflow-y-auto px-4 pt-4 pb-4 flex flex-col gap-3" style={{ minHeight: 0 }}>
        {/* Carte contact en tête */}
        <div className="bg-white rounded-2xl p-5 flex flex-col items-center gap-2 self-center">
          <Avatar name={conv.name} size={64} />
          <p
            className="text-base text-black text-center"
            style={{
              fontFamily:
                "'Cascadia Code', 'Cascadia Mono', ui-monospace, monospace",
              fontWeight: 400,
            }}
          >
            {prettyName(conv.name)}
          </p>
        </div>

        {conv.messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      {/* Aperçu du brouillon d'attachement, si présent */}
      {draftFiche && (
        <div className="bg-[#8C58FA] px-4 pt-3 -mb-2">
          <div
            className="flex items-center gap-2 bg-white/95 px-3 py-2"
            style={{ borderRadius: 9999 }}
          >
            <span
              className="flex-shrink-0 inline-block"
              style={{
                width: 10,
                height: 10,
                background: draftFiche.mediaColor,
                borderRadius: 9999,
              }}
            />
            <span
              className="flex-1 truncate"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 13,
                color: "black",
              }}
            >
              {draftFiche.prenom}{" "}
              <span style={{ fontWeight: 700 }}>{draftFiche.nom}</span> ·{" "}
              <span style={{ opacity: 0.7 }}>{draftFiche.mediaName}</span>
            </span>
            <button
              type="button"
              onClick={() => setDraftFiche(null)}
              aria-label="Retirer la pièce jointe"
            >
              <X size={16} className="text-gray-500" />
            </button>
          </div>
        </div>
      )}

      {/* Barre de saisie */}
      <div className="bg-[#8C58FA] px-3 py-3 pb-24 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-label="Partager une fiche"
          className="w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95 flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.22)", color: "white" }}
        >
          <Paperclip size={18} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={
            draftFiche ? "ajouter un message (optionnel)…" : "écrire un message…"
          }
          className="flex-1 bg-white rounded-2xl px-4 py-3 text-sm text-black placeholder:text-gray-400 outline-none"
          style={{
            fontFamily:
              "'Hiragino Kaku Gothic ProN', 'Hiragino Sans', -apple-system, system-ui, sans-serif",
          }}
        />
        <button
          onClick={send}
          aria-label="Envoyer"
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center transition-transform active:scale-95 flex-shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#8C58FA">
            <path d="M3 11l18-7-7 18-2-8-9-3z" />
          </svg>
        </button>
      </div>

      {pickerOpen && (
        <FichePicker
          onClose={() => setPickerOpen(false)}
          onPick={(fiche) => {
            setDraftFiche(fiche);
            setPickerOpen(false);
          }}
        />
      )}
    </div>
  );
}

/* ─── Bulle de message (avec ou sans fiche partagée) ───────── */
function MessageBubble({ message: m }) {
  const isMe = m.from === "me";
  const hour = m.time || timeNow();

  // Cas 1 — message simple sans pièce jointe
  if (!m.sharedFiche) {
    return (
      <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
        {isMe && (
          <p
            className="text-[10px] text-white/80 px-1 mb-1"
            style={{ fontFamily: "'Cascadia Code', monospace" }}
          >
            {ME}
          </p>
        )}
        <div
          className="max-w-[80%] rounded-2xl px-4 py-3"
          style={{
            background: isMe ? "rgba(255,255,255,0.18)" : "white",
            color: isMe ? "white" : "black",
            border: isMe ? "1px solid rgba(255,255,255,0.32)" : "none",
            borderTopRightRadius: isMe ? 4 : 16,
            borderTopLeftRadius: isMe ? 16 : 4,
          }}
        >
          <p
            className="text-[14px]"
            style={{
              fontFamily:
                "'Hiragino Kaku Gothic ProN', 'Hiragino Sans', -apple-system, system-ui, sans-serif",
              lineHeight: 1.5,
              whiteSpace: "pre-wrap",
            }}
          >
            {m.texte}
          </p>
        </div>
      </div>
    );
  }

  // Cas 2 — message avec fiche partagée : languette + bulle compactes
  return (
    <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
      <SharedFicheBubble message={m} isMe={isMe} />
    </div>
  );
}

// Bulle blanche avec languette au-dessus contenant la fiche partagée.
// Reprend la silhouette ContactSheet : languette top-droite (ou
// top-gauche en miroir si message reçu), corps blanc en dessous.
function SharedFicheBubble({ message: m, isMe }) {
  const fiche = m.sharedFiche;
  const [actionOpen, setActionOpen] = useState(false);
  const hour = m.time || timeNow();

  return (
    <div
      className="relative flex flex-col"
      style={{
        maxWidth: "82%",
        alignItems: isMe ? "flex-end" : "flex-start",
      }}
    >
      {/* Languette qui dépasse derrière la bulle — tappable */}
      <button
        type="button"
        onClick={() => setActionOpen(true)}
        className="transition-transform active:scale-95"
        style={{
          background: "white",
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          padding: "6px 14px 10px",
          marginBottom: -8, // s'enfonce sous la bulle
          marginRight: isMe ? 16 : 0,
          marginLeft: isMe ? 0 : 16,
          boxShadow: "0 -2px 6px rgba(0,0,0,0.10)",
          zIndex: 0,
          position: "relative",
        }}
      >
        <span
          className="whitespace-nowrap text-black"
          style={{
            fontFamily:
              "'Cascadia Code', 'Cascadia Mono', ui-monospace, monospace",
            fontSize: 13,
          }}
        >
          {fiche.prenom}{" "}
          <span style={{ fontWeight: 700 }}>{fiche.nom}</span>
        </span>
      </button>

      {/* Bulle du message */}
      <div
        className="rounded-2xl px-4 py-3 relative"
        style={{
          background: "white",
          color: "black",
          minWidth: 200,
          boxShadow: "0 4px 12px rgba(0,0,0,0.10)",
          zIndex: 1,
        }}
      >
        <p
          className="pr-12"
          style={{
            fontFamily:
              "'Hiragino Kaku Gothic ProN', 'Hiragino Sans', -apple-system, system-ui, sans-serif",
            fontSize: 14,
            lineHeight: 1.45,
            color: "black",
            whiteSpace: "pre-wrap",
          }}
        >
          {m.texte || (
            <span className="text-gray-400 italic">(fiche partagée)</span>
          )}
        </p>
        <span
          className="absolute text-[11px] text-gray-400"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            bottom: 6,
            right: 12,
          }}
        >
          {hour}
        </span>
      </div>

      {actionOpen && (
        <SharedFicheActionSheet
          fiche={fiche}
          onClose={() => setActionOpen(false)}
        />
      )}
    </div>
  );
}

/* ─── Action sheet quand on tape sur la languette d'une fiche ─ */
function SharedFicheActionSheet({ fiche, onClose }) {
  const [showFiche, setShowFiche] = useState(false);

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col justify-end"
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
        className="relative bg-white"
        style={{
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          boxShadow: "0 -8px 32px rgba(0,0,0,0.25)",
          paddingBottom: 16,
        }}
      >
        <div className="flex justify-center pt-2 pb-2">
          <span
            className="block rounded-full"
            style={{ width: 44, height: 4, background: "#D1D5DB" }}
          />
        </div>
        <div className="text-center pb-3 px-5">
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 15,
              color: "black",
            }}
          >
            {fiche.prenom}{" "}
            <span style={{ fontWeight: 700 }}>{fiche.nom}</span>
          </p>
          <p
            className="mt-0.5"
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 12,
              color: fiche.mediaColor,
              fontWeight: 700,
            }}
          >
            {fiche.mediaName}
          </p>
        </div>

        <div className="px-4 space-y-2">
          <button
            type="button"
            onClick={() => setShowFiche(true)}
            className="w-full py-3 transition-transform active:scale-[0.98]"
            style={{
              background: "#C5BDFB",
              color: "black",
              borderRadius: 7,
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Ouvrir la fiche
          </button>
          <button
            type="button"
            onClick={() => {
              // Pour le prototype, on confirme l'ajout via alert.
              // À brancher sur le carnet partagé quand le state sera lifté.
              alert(
                `${fiche.prenom} ${fiche.nom} ajouté·e à ton classeur (sous ${fiche.mediaName}).`
              );
              onClose();
            }}
            className="w-full py-3 text-white transition-transform active:scale-[0.98]"
            style={{
              background: "#8C58FA",
              borderRadius: 7,
              fontFamily: "'Syne', sans-serif",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Ajouter à mon classeur
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3"
            style={{
              background: "transparent",
              color: "#6B7280",
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 13,
            }}
          >
            Annuler
          </button>
        </div>
      </div>

      {/* Aperçu de la fiche en mode lecture seule */}
      {showFiche && (
        <SharedFichePreview fiche={fiche} onClose={() => setShowFiche(false)} />
      )}
    </div>
  );
}

/* ─── Preview "lecture seule" de la fiche partagée ───────── */
function SharedFichePreview({ fiche, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[95] flex flex-col"
      style={{ maxWidth: 430, margin: "0 auto", background: "#8C58FA" }}
    >
      <div className="sticky top-0 z-50 flex items-center justify-between px-5 pt-12 pb-4 bg-white">
        <button
          onClick={onClose}
          aria-label="Retour"
          className="w-11 h-11 rounded-full border-[2px] border-black flex items-center justify-center"
        >
          <ArrowLeft size={22} strokeWidth={2.2} />
        </button>
        <h1 className="font-display text-[18px] font-bold text-black tracking-wide truncate">
          {fiche.prenom} {fiche.nom}
        </h1>
        <div className="w-11" />
      </div>
      <div className="flex-1 grid-bg overflow-y-auto px-3 pt-5 pb-8">
        {/* Languette média */}
        <div
          className="rounded-[7px] flex items-center px-4 py-3 mb-3"
          style={{ background: fiche.mediaColor }}
        >
          <span
            className="text-white"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: 14,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {fiche.mediaName}
          </span>
        </div>

        {/* Carte info */}
        <div
          className="bg-white p-5"
          style={{
            borderRadius: 7,
            boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
          }}
        >
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 24,
              color: "black",
              lineHeight: 1,
            }}
          >
            {fiche.prenom}
          </p>
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 36,
              fontWeight: 700,
              color: "black",
              lineHeight: 1,
              marginTop: 4,
            }}
          >
            {fiche.nom}
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {fiche.type && (
              <span
                style={{
                  background: "#4ADE80",
                  borderRadius: 9999,
                  padding: "5px 14px",
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 13,
                }}
              >
                {fiche.type}
              </span>
            )}
            {fiche.secteur && (
              <span
                style={{
                  background: "#FFBD00",
                  borderRadius: 9999,
                  padding: "5px 14px",
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 13,
                }}
              >
                {fiche.secteur}
              </span>
            )}
          </div>

          <div
            className="mt-4 flex items-center gap-3 px-4 py-2.5"
            style={{ border: "1px solid black", borderRadius: 9999 }}
          >
            <span style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}>
              ☎ {fiche.tel}
            </span>
          </div>
          <div
            className="mt-2 flex items-center gap-3 px-4 py-2.5"
            style={{ border: "1px solid black", borderRadius: 9999 }}
          >
            <span style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}>
              ✉ {fiche.email}
            </span>
          </div>

          <p
            className="mt-4 text-[12px] text-gray-500 italic"
            style={{ fontFamily: "'Cascadia Code', monospace" }}
          >
            Historique des piges et statistiques sont personnelles à chaque pigiste — non partagés.
          </p>
        </div>
      </div>
    </div>
  );
}

function timeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}h${String(d.getMinutes()).padStart(2, "0")}`;
}

/* ─── Picker bottom-sheet — choix d'une fiche à partager ──── */
function FichePicker({ onClose, onPick }) {
  const [query, setQuery] = useState("");
  const all = useMemo(() => flatContacts(), []);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((c) =>
      `${c.prenom} ${c.nom} ${c.mediaName} ${c.fonction || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [all, query]);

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
            Partager une fiche
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-4 pb-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher dans le carnet…"
            className="w-full bg-gray-100 outline-none px-3 py-2"
            style={{
              borderRadius: 7,
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 13,
            }}
          />
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-6">
          {filtered.length === 0 && (
            <p
              className="text-center text-gray-500 py-8"
              style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}
            >
              Aucun contact ne correspond
            </p>
          )}
          {filtered.map((c) => (
            <button
              key={`${c.mediaId}-${c.prenom}-${c.nom}`}
              type="button"
              onClick={() =>
                onPick(
                  pickShareableFiche(c, c.mediaName, c.mediaColor, c.mediaId)
                )
              }
              className="w-full flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-gray-50 active:bg-gray-100"
              style={{ textAlign: "left" }}
            >
              <span
                className="flex-shrink-0 inline-block"
                style={{
                  width: 10,
                  height: 10,
                  background: c.mediaColor,
                  borderRadius: 9999,
                }}
              />
              <span className="flex-1 min-w-0">
                <span
                  className="block text-[14px] truncate text-black"
                  style={{ fontFamily: "'Cascadia Code', monospace" }}
                >
                  {c.prenom}{" "}
                  <span style={{ fontWeight: 700 }}>{c.nom}</span>
                </span>
                <span
                  className="block text-[11px] text-gray-500 truncate"
                  style={{ fontFamily: "'Cascadia Code', monospace" }}
                >
                  {c.mediaName} · {c.fonction || "Journaliste"}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Composant principal ──────────────────────────────────── */

export default function Messagerie({ params = {}, navigate }) {
  const [conversations, setConversations] = useState(CONVERSATIONS_INIT);
  const [openId, setOpenId] = useState(null);
  // Brouillon de fiche à attacher au prochain message d'une conv qu'on
  // va sélectionner (mode partage depuis le Trieur)
  const [pendingFiche, setPendingFiche] = useState(null);
  // Fiche pré-attachée à passer dans le ChatView une fois la conv ouverte
  const [prefillFiche, setPrefillFiche] = useState(null);

  // Création / ouverture automatique d'une conversation depuis
  // une autre page (ex. carte → CONTACTER pigiste).
  useEffect(() => {
    if (!params.openContact) return;
    const target = params.openContact;
    const targetName =
      target.name || `${target.prenom || ""} ${target.nom || ""}`.trim();
    const targetId = target.id || targetName.toLowerCase().replace(/\s+/g, "-");
    setConversations((prev) => {
      if (prev.find((c) => c.id === targetId)) return prev;
      return [
        {
          id: targetId,
          name: targetName,
          unread: false,
          messages: [],
        },
        ...prev,
      ];
    });
    setOpenId(targetId);
    if (navigate) navigate("messagerie", {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.openContact]);

  // Mode partage : fiche envoyée depuis le bouton "send" d'une fiche
  // rédacteur. On reste sur la liste pour que l'utilisateur choisisse
  // une conversation, puis on ouvre cette conv avec la fiche déjà jointe.
  useEffect(() => {
    if (params.shareFlow && params.attachFiche) {
      setPendingFiche(params.attachFiche);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.shareFlow]);

  const openConv = useMemo(
    () => conversations.find((c) => c.id === openId),
    [conversations, openId]
  );

  const handleSend = (convId, texte, sharedFiche) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              unread: false,
              messages: [
                ...c.messages,
                {
                  id: Date.now(),
                  from: "me",
                  texte,
                  time: timeNow(),
                  ...(sharedFiche ? { sharedFiche } : {}),
                },
              ],
            }
          : c
      )
    );
  };

  // — Vue chat —
  if (openConv) {
    return (
      <ChatView
        conv={openConv}
        onBack={() => setOpenId(null)}
        onSend={handleSend}
        prefillFiche={prefillFiche}
        onPrefillConsumed={() => setPrefillFiche(null)}
      />
    );
  }

  // — Vue liste —
  return (
    <div className="flex flex-col" style={{ minHeight: "100svh" }}>
      <Header title="Messagerie" />

      {/* Bannière de partage : visible quand on a une fiche en attente
          d'envoi et qu'on doit choisir une conversation. */}
      {pendingFiche && (
        <div
          className="sticky top-0 z-30 bg-[#8C58FA] px-4 py-3 flex items-center gap-3"
          style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.18)" }}
        >
          <span
            className="flex-shrink-0 inline-block"
            style={{
              width: 10,
              height: 10,
              background: pendingFiche.mediaColor,
              borderRadius: 9999,
            }}
          />
          <div className="flex-1 min-w-0">
            <p
              className="text-white text-[12px]"
              style={{ fontFamily: "'Cascadia Code', monospace", opacity: 0.85 }}
            >
              Partager
            </p>
            <p
              className="text-white truncate"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 14,
              }}
            >
              {pendingFiche.prenom}{" "}
              <span style={{ fontWeight: 700 }}>{pendingFiche.nom}</span>{" "}
              <span style={{ opacity: 0.7 }}>· choisis une conversation</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPendingFiche(null);
              if (navigate) navigate("messagerie", {});
            }}
            aria-label="Annuler le partage"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={20} className="text-white" />
          </button>
        </div>
      )}

      <div className="flex-1 grid-bg pt-5 pb-32">
        <div className="flex flex-col gap-3 px-3">
          {conversations.map((c) => (
            <ConversationTile
              key={c.id}
              conv={c}
              onClick={() => {
                setConversations((prev) =>
                  prev.map((x) =>
                    x.id === c.id ? { ...x, unread: false } : x
                  )
                );
                // Si on est en mode partage, on prépare la fiche pour
                // qu'elle soit pré-attachée à l'ouverture du ChatView.
                if (pendingFiche) {
                  setPrefillFiche(pendingFiche);
                  setPendingFiche(null);
                  if (navigate) navigate("messagerie", {});
                }
                setOpenId(c.id);
              }}
            />
          ))}
        </div>
      </div>

      <Coachmark
        id="messagerie"
        position="bottom"
        title="Tes discussions entre pigistes"
        text="Touche une conversation pour l'ouvrir. Dans le chat, le trombone te permet de partager une fiche contact à un autre pigiste en un geste."
      />
    </div>
  );
}
