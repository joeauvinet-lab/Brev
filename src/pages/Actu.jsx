import { useState } from "react";
import { RefreshCw } from "lucide-react";
import Header from "../components/Header";

const actus = [
  {
    id: 1,
    photo: null,
    ancienLogo: { text: "F", bg: "#1565C0", style: "italic-f" },
    nouveauLogo: { text: "M", bg: "#FFFFFF", textColor: "#000", border: true },
    date: "Le 30 juin 2026",
    alerte: true,
  },
  {
    id: 2,
    photo: null,
    ancienLogo: { text: "Libération", bg: "#FFFFFF", textColor: "#E53935", border: true },
    nouveauLogo: { text: "ouest france", bg: "#E53935", textColor: "#FFFFFF" },
    date: "Le 19 mai 2026",
    alerte: true,
  },
];

function MediaLogo({ logo, size = 64 }) {
  return (
    <div
      className="rounded-2xl flex items-center justify-center font-bold overflow-hidden flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: logo.bg,
        border: logo.border ? "2px solid #E5E7EB" : "none",
        color: logo.textColor || "#FFFFFF",
        fontSize: logo.text.length > 2 ? 10 : 26,
        fontFamily: "Space Mono, monospace",
        fontStyle: logo.style === "italic-f" ? "italic" : "normal",
      }}
    >
      {logo.text === "F"
        ? <span style={{ fontSize: 28, fontWeight: 900 }}>𝔽</span>
        : logo.text === "M"
        ? <span style={{ fontFamily: "Times New Roman, serif", fontSize: 30 }}>M</span>
        : <span className="text-center px-1 leading-tight text-xs">{logo.text}</span>
      }
    </div>
  );
}

function PersonPhoto({ size = 64 }) {
  return (
    <div className="rounded-full overflow-hidden bg-gray-300 flex-shrink-0"
      style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect width="64" height="64" fill="#D1C4E9"/>
        <circle cx="32" cy="26" r="12" fill="#9E9E9E"/>
        <path d="M8 60c0-13.255 10.745-24 24-24s24 10.745 24 24" fill="#9E9E9E"/>
      </svg>
    </div>
  );
}

export default function Actu() {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Actus" />
      <div className="flex-1 grid-bg px-4 pt-5 pb-28 space-y-4">
        {actus.map(actu => (
          <div key={actu.id} className="relative bg-[#F5EFE0] rounded-2xl p-4">
            {/* Alerte rouge */}
            {actu.alerte && (
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full z-10" />
            )}
            <div className="flex items-center gap-3">
              <PersonPhoto size={60} />
              <MediaLogo logo={actu.ancienLogo} size={64} />
              {/* Flèche */}
              <svg width="18" height="18" viewBox="0 0 18 18">
                <polygon points="4,4 14,9 4,14" fill="#7B6DEA"/>
              </svg>
              <MediaLogo logo={actu.nouveauLogo} size={64} />
            </div>
            <p className="text-sm text-gray-600 mt-3 text-right" style={{ fontFamily: "Space Mono, monospace" }}>
              {actu.date}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
