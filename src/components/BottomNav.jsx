const tabs = [
  {
    id: "carte", label: "Carte",
    icon: (active) => (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <path d="M13 2C9.13 2 6 5.13 6 9c0 5.25 7 15 7 15s7-9.75 7-15c0-3.87-3.13-7-7-7z" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" fill="none"/>
        <circle cx="13" cy="9" r="2.5" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8"/>
      </svg>
    )
  },
  {
    id: "trieur", label: "Trieur",
    icon: (active) => (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <rect x="5" y="3" width="16" height="20" rx="2" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8"/>
        <line x1="9" y1="9" x2="17" y2="9" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="9" y1="13" x2="17" y2="13" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="9" y1="17" x2="14" y2="17" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: "dashboard", label: "Accueil",
    icon: (active) => (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <path d="M3 11.5L13 3l10 8.5V23a1 1 0 01-1 1H16v-6h-6v6H4a1 1 0 01-1-1V11.5z" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" fill="none"/>
      </svg>
    )
  },
  {
    id: "suivi", label: "Suivi",
    icon: (active) => (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <rect x="3" y="3" width="20" height="20" rx="2" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8"/>
        <line x1="7" y1="9" x2="19" y2="9" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="7" y1="13" x2="19" y2="13" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="7" y1="17" x2="14" y2="17" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: "messagerie", label: "Messages",
    icon: (active) => (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <rect x="3" y="4" width="20" height="14" rx="3" stroke={active ? "white" : "#1C1C1E"} strokeWidth="1.8"/>
        <circle cx="9" cy="11" r="1.5" fill={active ? "white" : "#1C1C1E"}/>
        <circle cx="13" cy="11" r="1.5" fill={active ? "white" : "#1C1C1E"}/>
        <circle cx="17" cy="11" r="1.5" fill={active ? "white" : "#1C1C1E"}/>
        <path d="M8 18l-3 4h6l-3-4z" fill={active ? "white" : "#1C1C1E"}/>
      </svg>
    )
  },
];

export default function BottomNav({ active, onChange, badgeCounts = {} }) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white z-50">
      <div className="flex items-center">
        {tabs.map(({ id, icon }) => {
          const isActive = active === id;
          const badge = badgeCounts[id];
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex-1 flex items-center justify-center py-4 relative transition-colors ${
                isActive ? "bg-[#8C58FA]" : "bg-white"
              }`}
              style={{ minHeight: 64 }}
            >
              <div className="relative">
                {icon(isActive)}
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
