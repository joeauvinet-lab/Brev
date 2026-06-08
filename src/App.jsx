import { useState } from "react";
import BottomNav from "./components/BottomNav";
import Dashboard from "./pages/Dashboard";
import Trieur from "./pages/Trieur";
import Carte from "./pages/Carte";
import Suivi from "./pages/Suivi";
import Messagerie from "./pages/Messagerie";

const PAGES = {
  carte: Carte,
  trieur: Trieur,
  dashboard: Dashboard,
  suivi: Suivi,
  messagerie: Messagerie,
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  // Paramètres optionnels passés à la page (ex. ouvrir une conversation
  // précise dans Messagerie). Réinitialisés quand on change de page
  // via la bottom nav.
  const [pageParams, setPageParams] = useState({});

  // Navigation programmatique : utilisée par les pages pour se renvoyer
  // mutuellement vers une cible précise (« CONTACTER » depuis la carte
  // → messagerie + conversation pré-ouverte, par exemple).
  const navigate = (newPage, params = {}) => {
    setPage(newPage);
    setPageParams(params);
  };

  const Page = PAGES[page];

  return (
    <div className="flex flex-col" style={{ minHeight: "100svh" }}>
      <div className="flex-1">
        <Page params={pageParams} navigate={navigate} />
      </div>
      <BottomNav
        active={page}
        // Click sur la bottom nav → on remet à zéro les params pour
        // revenir à l'état par défaut de la page (liste, dashboard, etc.)
        onChange={(p) => navigate(p)}
        badgeCounts={{ messagerie: 1 }}
      />
    </div>
  );
}
