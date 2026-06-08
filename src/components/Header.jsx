import { Bell, HelpCircle } from "lucide-react";
import { resetAllCoachmarks } from "./Coachmark";

export default function Header({ title }) {
  const handleHelp = () => {
    resetAllCoachmarks();
    // Force re-render des coachmarks de la page en cours en rechargeant
    // simplement la vue. Plus simple qu'un système d'event global pour
    // un proto de démo.
    if (typeof window !== "undefined") window.location.reload();
  };

  return (
    <div className="sticky top-0 z-50 flex items-center justify-between px-5 pt-12 pb-4 bg-white">
      <button className="w-11 h-11 rounded-full border-[2px] border-black flex items-center justify-center">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="9" r="3.6" stroke="black" strokeWidth="2" />
          <path
            d="M4.8 19.2c1.6-3.5 4.4-5.2 7.2-5.2s5.6 1.7 7.2 5.2"
            stroke="black"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <h1 className="font-display text-[20px] font-bold text-black tracking-wide whitespace-nowrap">
        {title}
      </h1>
      <div className="flex items-center gap-3">
        <button
          onClick={handleHelp}
          aria-label="Revoir les astuces"
          className="flex items-center justify-center"
          title="Revoir les astuces"
        >
          <HelpCircle size={24} strokeWidth={2} className="text-black" />
        </button>
        <div className="relative">
          <Bell size={28} strokeWidth={2} className="text-black" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full" />
        </div>
      </div>
    </div>
  );
}
