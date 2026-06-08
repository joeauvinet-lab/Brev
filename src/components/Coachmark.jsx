import { useEffect, useState } from "react";

/**
 * Coachmark — bulle d'aide jaune qui apparaît à la première visite d'une page.
 *
 * Props :
 *  - id        : clé localStorage unique (ex. "trieur"). Stocké sous
 *                `brev:coachmark:<id>`. Si déjà "1", n'affiche rien.
 *  - position  : "top" | "bottom" | "center". Par défaut "bottom".
 *  - title     : titre court (gras)
 *  - text      : explication (1-2 phrases, tutoiement chaleureux)
 *  - delay     : ms avant apparition (laisse la page se monter). Par défaut 400.
 */
export default function Coachmark({
  id,
  position = "bottom",
  title,
  text,
  delay = 400,
}) {
  const storageKey = `brev:coachmark:${id}`;
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(storageKey) === "1") return;
    const t = setTimeout(() => {
      setMounted(true);
      // Petit délai supplémentaire pour la transition d'entrée
      requestAnimationFrame(() => setVisible(true));
    }, delay);
    return () => clearTimeout(t);
  }, [storageKey, delay]);

  const dismiss = () => {
    setVisible(false);
    setTimeout(() => {
      setMounted(false);
      localStorage.setItem(storageKey, "1");
    }, 200);
  };

  if (!mounted) return null;

  // Positionnement
  const posStyle =
    position === "top"
      ? { top: 80, left: 16, right: 16 }
      : position === "center"
      ? { top: "40%", left: 16, right: 16 }
      : { bottom: 96, left: 16, right: 16 }; // au-dessus de la bottom nav

  return (
    <>
      {/* Overlay très léger pour focaliser sans masquer */}
      <div
        onClick={dismiss}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.18)",
          opacity: visible ? 1 : 0,
          transition: "opacity 200ms ease",
          zIndex: 90,
        }}
      />
      {/* Bulle */}
      <div
        role="dialog"
        aria-label={title}
        style={{
          position: "fixed",
          ...posStyle,
          background: "#FFCF33",
          color: "#1a1a1a",
          borderRadius: 18,
          padding: "14px 16px 12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
          zIndex: 100,
          transform: visible ? "translateY(0)" : "translateY(8px)",
          opacity: visible ? 1 : 0,
          transition: "transform 220ms ease, opacity 220ms ease",
          fontFamily:
            '"Hiragino Kaku Gothic Pro", system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div
            aria-hidden
            style={{
              fontSize: 22,
              lineHeight: 1,
              marginTop: 2,
            }}
          >
            👋
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {title && (
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 15,
                  marginBottom: 2,
                  letterSpacing: -0.2,
                }}
              >
                {title}
              </div>
            )}
            <div style={{ fontSize: 13.5, lineHeight: 1.4 }}>{text}</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 10,
          }}
        >
          <button
            onClick={dismiss}
            style={{
              background: "#1a1a1a",
              color: "#FFCF33",
              border: "none",
              borderRadius: 999,
              padding: "6px 14px",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Compris ✓
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * Utilitaire pour reset tous les coachmarks (utile pour bouton "Revoir les
 * astuces" si tu l'ajoutes plus tard dans un menu de réglages).
 */
export function resetAllCoachmarks() {
  if (typeof window === "undefined") return;
  Object.keys(localStorage)
    .filter((k) => k.startsWith("brev:coachmark:"))
    .forEach((k) => localStorage.removeItem(k));
}
