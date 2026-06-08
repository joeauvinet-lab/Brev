import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Plus,
  SlidersHorizontal,
  ArrowLeft,
  X,
  Phone,
  Mail,
  Star,
  Send,
  Pencil,
  Upload,
  Bell,
  Trash2 as Trash,
} from "lucide-react";

// Icône lien (lucide v1 ne l'expose pas sous le nom Link)
function LinkIcon({ size = 16, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
import Header from "../components/Header";
import Coachmark from "../components/Coachmark";

/* ============================================================
 * BREV — Trieur (Contacts)
 * Métaphore classeur : chaque média = intercalaire (languette à
 * gauche, logo posé sur la languette). Chaque rédacteur = onglet
 * crème avec languette à droite. Tout s'empile avec un z-index
 * décroissant pour produire l'effet "feuilletage".
 * ============================================================ */

/* ─── Bibliothèque partagée des médias ─────────────────────────
 * Catalogue référencé par l'app, accessible à tous les pigistes.
 * Les pigistes peuvent ajouter un média de cette liste à leur
 * carnet d'adresses, ou créer une nouvelle fiche si elle n'existe pas.
 * ───────────────────────────────────────────────────────────── */
const MEDIA_CATALOG = [
  { id: "topo", name: "TOPO", color: "#E20031", logoStyle: "topo" },
  { id: "llm", name: "La Lettre Du Musicien", color: "#474747", logoStyle: "llm" },
  { id: "of", name: "ouest france", color: "#FF3333", logoStyle: "of" },
  { id: "lm", name: "Le Monde", color: "#426AE8", logoStyle: "lm" },
  { id: "fig", name: "LE FIGARO", color: "#426AE8", logoStyle: "fig" },
  { id: "rtl", name: "RTL", color: "#FF3333", logoStyle: "rtl" },
  // Médias supplémentaires de la bibliothèque (sans logo officiel)
  { id: "liberation", name: "Libération", color: "#E50019", logoStyle: "custom" },
  { id: "mediapart", name: "Mediapart", color: "#0F1320", logoStyle: "custom" },
  { id: "france-inter", name: "France Inter", color: "#E2241D", logoStyle: "custom" },
  { id: "charlie-hebdo", name: "Charlie Hebdo", color: "#000000", logoStyle: "custom" },
  { id: "telerama", name: "Télérama", color: "#3D3D3D", logoStyle: "custom" },
  { id: "humanite", name: "L'Humanité", color: "#C8102E", logoStyle: "custom" },
  { id: "express", name: "L'Express", color: "#0E2C52", logoStyle: "custom" },
  { id: "obs", name: "L'Obs", color: "#0079C2", logoStyle: "custom" },
];

/* — Palette médias (selon la nouvelle spec) — */
const MEDIA = {
  topo: { name: "TOPO",                  color: "#E20031", logoStyle: "topo" },
  llm:  { name: "La Lettre Du Musicien", color: "#474747", logoStyle: "llm"  },
  of:   { name: "ouest france",          color: "#FF3333", logoStyle: "of"   },
  lm:   { name: "Le Monde",              color: "#426AE8", logoStyle: "lm"   },
  fig:  { name: "LE FIGARO",             color: "#426AE8", logoStyle: "fig"  },
  rtl:  { name: "RTL",                   color: "#FF3333", logoStyle: "rtl"  },
};

// Fond des fiches rédacteurs : blanc pur, avec dégradé en bas
// pour ombrer subtilement la fiche située dessous.
const CONTACT_BG =
  "linear-gradient(to bottom, #ffffff 0%, #ffffff 72%, #ECECEC 100%)";

const FAVORITES_KEY = "brev:favoriteContacts";

// Identifiant unique d'un contact pour le set de favoris
const contactKey = (c) => `${c.prenom}-${c.nom}`;

// Hook : favoris persistés en localStorage
function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(Array.from(favorites))
      );
    } catch {
      /* ignore */
    }
  }, [favorites]);

  const toggle = useCallback((c) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      const k = contactKey(c);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }, []);

  const has = useCallback((c) => favorites.has(contactKey(c)), [favorites]);

  return { favorites, has, toggle };
}

export const INITIAL_GROUPS = [
  {
    id: "topo",
    media: MEDIA.topo,
    contacts: [
      { prenom: "Mathieu", nom: "GIGAUD", email: "m.gigaud@topo.fr", tel: "06 11 22 33 44", fonction: "Rédacteur en chef" },
      { prenom: "Morice",  nom: "DAL",    email: "m.dal@topo.fr",    tel: "06 55 66 77 88", fonction: "Journaliste"      },
    ],
  },
  {
    id: "llm",
    media: MEDIA.llm,
    contacts: [
      { prenom: "Lou",    nom: "KINTZLER", email: "l.kintzler@ldm.fr", tel: "06 22 33 44 55", fonction: "Rédactrice"        },
      { prenom: "Chiara", nom: "MILLAN",   email: "c.millan@ldm.fr",   tel: "07 11 22 33 44", fonction: "Cheffe de rubrique"},
    ],
  },
  {
    id: "of",
    media: MEDIA.of,
    contacts: [
      { prenom: "Laurine", nom: "SILVA", email: "l.silva@ouestfrance.fr", tel: "06 33 44 55 66", fonction: "Journaliste"        },
      { prenom: "Jeanne",  nom: "PENO",  email: "j.peno@ouestfrance.fr",  tel: "06 44 55 66 77", fonction: "Rédactrice en chef" },
    ],
  },
  {
    id: "lm",
    media: MEDIA.lm,
    contacts: [
      { prenom: "Louis", nom: "PELLEN", email: "l.pellen@lemonde.fr", tel: "06 55 66 77 88", fonction: "Journaliste"  },
      {
        prenom: "Lisa",
        nom: "DINE",
        email: "l.dine@lemonde.fr",
        tel: "07 68 12 34 56",
        fonction: "Correspondante",
        details: {
          type: "presse écrite",
          secteur: "culture",
          pigesTotal: 12,
          themes: [
            { name: "culture", sent: 2, total: 4 },
            { name: "territoire", sent: 6, total: 8 },
          ],
        },
      },
      { prenom: "Jean",  nom: "DENIS",  email: "j.denis@lemonde.fr",  tel: "06 22 11 00 99", fonction: "Journaliste"  },
    ],
  },
  {
    id: "fig",
    media: MEDIA.fig,
    contacts: [
      { prenom: "Pierre", nom: "SAGE", email: "p.sage@lefigaro.fr", tel: "06 77 88 99 00", fonction: "Grand reporter" },
    ],
  },
  {
    id: "rtl",
    media: MEDIA.rtl,
    contacts: [
      { prenom: "Sophie",  nom: "SAUX",  email: "s.saux@rtl.fr",  tel: "06 10 20 30 40", fonction: "Journaliste" },
      { prenom: "Aymeric", nom: "GAROI", email: "a.garoi@rtl.fr", tel: "07 50 60 70 80", fonction: "Reporter"    },
      { prenom: "Louise",  nom: "SAND",  email: "l.sand@rtl.fr",  tel: "06 90 80 70 60", fonction: "Journaliste" },
    ],
  },
];

/* ─── Logos médias (SVG fournis par l'utilisateur, blancs sur fond média) ── */
function TopoLogo({ width = 95 }) {
  return (
    <svg
      width={width}
      viewBox="0 0 1488.08 551.45"
      fill="#fff"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
      aria-label="TOPO"
    >
      <g>
        <path d="M158.82,362.61V109.37s329.73,0,329.73,0l.35,20.1c-72.91,53.86-95.35,152.94-51.02,233.67l-61.45.22v77.65s-10-.42-10-.42l-85.68.04-9.27.21-.03-77.52-112.63-.7Z" />
        <path d="M1286.49,275.21c0,91.68-74.51,166-166.43,166s-166.43-74.32-166.43-166,74.51-166,166.43-166,166.43,74.32,166.43,166ZM1144.61,275.23c0-13.52-10.99-24.49-24.55-24.49s-24.55,10.96-24.55,24.49,10.99,24.49,24.55,24.49,24.55-10.96,24.55-24.49Z" />
        <path d="M723.73,383.02c-36.92,41.65-84.75,61.01-139.31,57.47-74.18-4.81-134.68-59.99-149.85-129.26-16.52-75.45,20.26-150.05,87.19-184.03,67.8-34.42,153.36-18.39,201.24,40.47l.73,215.35ZM621.6,275.24c0-13.52-10.99-24.48-24.54-24.48s-24.54,10.96-24.54,24.48,10.99,24.48,24.54,24.48,24.54-10.96,24.54-24.48Z" />
        <path d="M844.28,385.53l-.46,55.23-8.63-.12-86.89-.04-9.33-.05-.02-331.28,125.9.73c43.64,1.9,81.84,26.2,105.96,61.59-35.58,50.91-42.62,116.03-18.4,174.05-27.93,27.45-65.37,42.34-108.12,39.88ZM879.66,242.74c0-13.53-10.99-24.49-24.55-24.49s-24.55,10.96-24.55,24.49,10.99,24.49,24.55,24.49,24.55-10.96,24.55-24.49Z" />
      </g>
    </svg>
  );
}

function LeMondeLogo({ width = 115 }) {
  return (
    <svg
      width={width}
      viewBox="0 0 1488.08 551.45"
      fill="#fff"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
      aria-label="Le Monde"
    >
      <g>
        <path d="M670.5,245.22c0-15.19,3.71-30.71,14.67-40.95l9.88-7.77-45.25-26.44-20.35,12.23v193.08s-.84,8.79-.84,8.79c-.35,3.65-2.74,6.63-5.71,8.78l-7.95,4.74-28.05,14.27c-.75.38-2.27.24-3.45.14v-213.65c0-3.08-.46-5.62-1.14-8.41-1.23-2.29-2.76-4.12-4.8-5.76l-17.07-13.81-19.59,11.09v112.51c-.19,6-.56,11.39-1.95,17.09-2.18,8.91-7.2,16.6-15.05,21.55l-39.76,25.08-3.85-6.51c10.99-8.34,14.56-21.51,14.56-35.16v-117.33c0-3.72-.41-7.04-1.31-10.41-2.11-7.83-9.81-7.67-17.2-6.59l-26.41,3.86c-4.98.73-9.86-.08-14.36-1.87-7.03-2.81-10.83-9.41-10.03-16.95.62-5.83,3.09-10.88,6.29-15.83l16.99-22.31,8.47,5.75-6.56,9.45c-1.47,2.12-2.61,4.54-3.04,7.06-.57,3.29,1.39,6.08,4.71,6.63,3.01.5,6.31.19,9.31-.98l28.1-10.89c6.67-2.58,13.37-4.13,20.48-4.17,8.13.1,15.58,2.78,21.29,8.46,5.1,5.19,8.15,11.68,9.38,18.92l45.23-27.18,39.13,29.88,48.3-29.88,39.77,22.51c3.82,1.75,7.36,2.93,11.54,2.95,3.32-.34,6.53-1.18,9.52-2.72l11.34-5.86,5.33,8.88c.07.12.42.64.3.71l-.82.49-17.65,10.52c-13.11,7.82-17.1,22.15-17.1,36.94v148.76c0,5.58.82,11.27,5.39,13.87l5.62,3.2,12.94-7.5.65-.52.66.51,4.27,8.63-47.94,28.72-17.76-12.06c-4.29-2.92-6.84-7.26-8.15-12.16-.54-3.02-.96-5.72-.96-8.95l.02-133.42Z" />
        <path d="M1126.58,372.15l-.02-100.28-15.66,8.38.02-10.36,92.51-53.62.03-7.15c-.48-13.48-7.55-26.06-19.05-33.15l-12.68-7.29-17.65,9.6-10.64-5.04,53.93-31.41,18.78,11.75c3.6,2.25,6.69,4.74,9.84,7.56,11.61,10.81,16.89,24.89,16.89,40.89v161.79s.01.99.01.99c0,.15.38,0,.55-.09l12.58-6.64.74-.11,3.3,8.62-79.95,46.78-46.59-29.23c-4.37-2.74-6.43-6.66-6.96-11.98ZM1201.17,382.67l2.32-.48v-147.14s-2.64-1.61-2.64-1.61l-34.1,20.74.05,99.8c0,4.13,2.13,7.65,5.46,9.82l28.92,18.87Z" />
        <path d="M1029.12,377.37l-.43-106.92c-.02-4.55-2.01-8.23-5.32-11.03l-18.64-14.71-15.66,9.1v128.09c-.28,7.07-2.58,11.21-8.99,14.02l-27.67,12.14c-.81.36-2.36.16-3.38-.07v-150.77s-11.82-13.24-11.82-13.24l-16.37,9.83-6.48-7.56,48.03-29.22,23.99,25.82,45.39-25.81,30.77,23.08c2.82,2.12,4.39,4.96,5.26,8.24l.57,6.48v109.73s.54,7.35.54,7.35c.25,3.36,2.38,6.1,5.24,7.81l5.75,3.44,13.19-7.5.98-.1,3.65,8.38-41.53,24.28-16.81-10c-4.75-2.83-7.86-7.24-9.26-12.5-.55-2.74-.99-5.13-1.01-8.34Z" />
        <path d="M828.68,408.97l-49.05-28.83c-4.73-2.78-6.96-6.89-7.37-12.44l-.03-103.6-16.38,9.41v-10.98s79.68-46.27,79.68-46.27l50.41,29.98c4.03,2.4,5.77,6.53,6,11.09v103.39s13.32-6.71,13.32-6.71l3.44,8.29-80.03,46.66ZM851.9,378.05l-.02-103c0-4.37-1.99-7.93-5.65-10.05l-31.36-18.21c-.66-.19-1.96.28-2.62.78l-.36,102.14c-.02,4.41,2.03,8.1,5.63,10.2l32.1,18.72,2.29-.59Z" />
        <path d="M1342.39,413.35l-42.54-27.67c-3.92-2.55-5.65-6.55-6.07-11.14v-107.66s-16.41,9.11-16.41,9.11l-.08-10.66,80.02-46.8,21.25,23.36,26.52,29.13,3.31,3.64.4.49c.08.1-.31.43-.49.54l-74.36,45.23.03,36.75c.12,2.88,1.12,5.07,3.41,6.78l29.13,20.13,30.53-16.45c.3-.16.82-.36.91-.17l.44.9,4.04,9.58-60.04,34.91ZM1368.41,283.72l-30.91-36.36-3.54,1.98.03,55.84,34.43-21.46Z" />
        <path d="M359.53,376.37l-59.9,34.7-42.4-27.47c-3.89-2.52-5.67-6.49-6.08-11.08v-107.1s-16.4,9.06-16.4,9.06l-.08-10.6,79.85-46.53,51.15,56.43-74.45,45.38.03,37.12c.24,2.8,1.19,4.94,3.46,6.48l28.58,19.71,31.34-16.79,4.9,10.7ZM291.27,303.47l34.33-21.29-31.28-36.21-3.1,1.92.05,55.57Z" />
        <path d="M170.21,232.43l5.22,29.99c2.36,13.58,4.87,29.16,2.99,42.57-1.63,11.6-7.37,21.82-16.87,28.78l-29,21.25-4.59-5.31c6.81-9.19,8.14-22.78,7.64-34.25-.43-9.86-1.65-19.27-3.44-28.99l-6.17-33.56c-1.74-9.47-2.81-18.55-3.36-28.17-1.02-17.76,4.09-34.77,14.74-48.96,17.15-22.85,44.97-35.64,73.6-33.78,22.85,1.13,43.46,11.09,56.36,30.32l-52.96,33.12-.14-11.69,11.65-7.99c3.91-2.68,3.73-6.91,1.79-11.35-3.12-7.13-8.4-13-14.97-17.15-5.2-3.28-10.88-4.41-16.94-3.83-9.45.9-17.3,6.05-22.01,14.3-6.49,11.36-7.47,25.81-6.61,38.93.57,8.73,1.53,16.97,3.07,25.78Z" />
        <path d="M184.83,411.05c-7.99-15.84-24.95-23.2-41.92-23.63-29.07-.09-56.46,10.04-80.62,25.92l-3.47-4.61c4.39-5.19,8.76-9.76,13.83-14.21,18.28-16.07,41.51-29.78,65.28-35.6,7.92-1.94,15.66-2.63,23.82-2.34,20.87.74,39.03,6.23,52.44,23.23l11.85-7.61,4.56,9.15-45.78,29.7Z" />
        <path d="M499.05,412.18c-5.52-14.22-18.26-21.32-32.97-22.53-24.43-.75-50.26,9.01-69.84,23.66l-4.27-5.4c26.86-28.11,71.51-53.55,110.96-44.31,10.78,2.52,20.35,7.88,27.91,16.06l17.28-9.58,4.99,9.96-54.06,32.16Z" />
      </g>
    </svg>
  );
}

function LeFigaroLogo({ width = 130 }) {
  return (
    <svg
      width={width}
      viewBox="0 0 1488.08 551.45"
      fill="#fff"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
      aria-label="LE FIGARO"
    >
      <g>
        <path d="M1190.6,352.33l-12.18-17.56-10.76-15.81c-5.02-1.81-15.44-1.83-17.38-.4-1.16.86-.96,4.33-.99,5.94l-.24,11.23c-.03,1.53,1.4,5.12,3.33,5.16l16.28.35-.2,29.89-88.63-.03-.33-28.98c1.37-.54,4.58-1.23,5.97-1.1,4.82.45,8.35-2.26,8.35-7.16l-.02-70.1c0-2.3-2.44-6.91-4.65-6.94l-15.19-.22-.04-29.67,117.19.05,9.56,1.39c8.78,1.27,25.31,7.05,31.64,12.06,13.17,10.43,18.62,22.72,16.87,39.99-1.56,15.43-13.02,25.66-28.35,30.84l13.2,19.13c2.1,3.04,5.39,8.27,8.29,10.39l17.93.37.7,15.06-.94,14.93-54.93.02c-3.06-1.49-5.86-5.93-7.8-8.85l-6.69-10ZM1196.73,279.4c4.25-12.03-8.34-21.94-15.66-22.05l-31.77-.46-.12,35.44,28.54-.4c7.85-.11,16.05-4.15,19.01-12.53Z" />
        <path d="M1376.21,372.36l-12.8,2.17c-6.4,1.08-12.79,1.12-19.16,0l-11.7-2.04c-5.66-.99-10.18-1.42-15.14-2.98-13.42-4.22-24.61-10.44-34.05-21.07-9.83-11.06-16.36-24.56-18.71-39.47-1.1-6.97-1.71-13.62-.21-20.41l2.8-12.65c3.18-14.35,19.32-32.9,31.32-39.04l11.08-5.67c13.2-6.75,44.71-9.68,61.07-6.71l10.29,1.87,14.8,4.09,12.72,6.28c13.04,6.44,25.16,20.68,30.36,34.51,1.74,4.64,4.04,10.83,4.21,15.43l.71,18.61c.45,11.95-7,30.4-14.83,39.39-5.41,6.21-11.17,12.44-18.28,16.12l-9.33,4.83-14.71,5.6-10.44,1.14ZM1359.05,343.78c9.77-1.64,17.16-7.91,20.62-17.46,1.23-3.39,4.43-9.33,4.44-12.65l.12-28.59c.03-6.5-4.24-14.49-7.87-20.07-5.9-9.05-17.58-12.7-28.39-10.37-8.69,1.88-16.87,8.88-20.16,18.7-.82,2.45-3.23,7.18-3.23,9.75l.07,29.29,2.8,9.79c3.87,13.52,18.03,23.88,31.6,21.6Z" />
        <path d="M800.88,292.37l83.4-.1.44,20.31c.27,12.62-13.29,35.91-25.97,43.9l-9.46,5.96c-8.99,5.67-18.79,8.89-29.75,9.29l-12.07,1.89-24.59.06-9.41-1.86c-8.54.34-15.24-1.52-22.83-4.7-17.16-7.18-22.77-10.85-35.69-26.15-11.78-13.95-15.45-37.52-11.85-55.65,5.82-29.35,20.63-44.28,47.47-55.17,7.66-3.11,15.35-4.05,23.67-5.12l9.46-1.22,15.05.55,10.32,1.68c6.24,1.02,14.56,2.69,19.99,5.44l13.95,7.07,1.88-11.62,31.57-.08c1.27,0,3.92,1.78,4.75,2.67l-.12,41.33-38.71-.06c-7-7.91-14.47-14.95-25.18-16.61-17.06-2.64-31.23-1.08-43.47,11.24-15.88,15.98-16.39,48.43-3.2,67.64,8.25,12.02,25.21,16.17,38.06,12.73,15.3-4.1,24.38-17.57,22.22-24.8-.39-1.31-3.27-3.11-4.78-3.12l-25.19-.3.08-25.25Z" />
        <path d="M521.11,329.8l-11.34-4.46-.05,15.31,16.42.71.28,25.79c.01,1.22-2.3,4.04-3.6,4.04l-88.98-.09-.18-29.89,14.23-.17c1.21-.01,4.28-2.08,4.28-3.62v-30.88s-13.65-8.6-13.65-8.6c-5.8-3.66-11.4-8.35-14.36-13.56l11-1.25-9.43-5.61-19.4-19.6c-4.34-4.39-6.82-9.67-10.52-15.51l11.45,1.17-7.17-8.88c-9.73-15.58-12.45-33.73-9.44-51.86,4.58-.02,4.76,4.62,6.74,6.79,7.6,8.35,15.02,16.67,23.82,23.57l18.72,14.68c13.78,10.81,26.53,21.33,36.58,36.11-4.23-14.19-13.96-24.42-24.33-34.61.43-.99,2.01-2.49,2.77-2.49l130.49.06-.11,38.1-36.56-.13c-.1-3.19-.14-5.57-.94-6.47-.8-.9-3.56-1.78-5.12-1.78l-35.17.1-.34,23.85c-.02,1.64,2.39,5.18,4.17,5.19l37.44.35v25.89s-33.79.64-33.79.64l8.19,9.92c.67.81,1.57,3.5,1.82,4.54s-2.83,3.06-3.93,2.62Z" />
        <path d="M280.49,340.92l43.77.14,2.07-8.36,32.31.05-.49,38.42h-152.02s-.45-29.91-.45-29.91l12.18-.16c1.72-.02,5.54-1.7,5.54-3.71l.06-76.07c0-2.09-2.64-4.71-4.31-4.7l-13.64.06.33-29.72,152.35-.03c.7,12.99.65,25.26.27,38.13l-32.53-.13c.29-4.4-1.48-8.29-4.83-8.28l-40.48.14-.13,27.11c2.56,1.89,6.74,2.29,9.85,2.28l35.12-.15.05,26.23-44.91.22-.11,28.43Z" />
        <path d="M996.98,340.67c-.82-4.2-2.33-9.15-4.68-13.87l-51.55.17c-4.2,1.1-6.06,8.06-6.02,12.83l12.8,1.4.03,29.88-60.32.15c-1.55,0-3.21-.18-4.09-.75s-1.86-3.5-1.84-4.66l.33-22.93c4.57-4.92,13.66,2.56,17.82-7.49l11.77-28.47,12.81-31.3,12.61-31.18,2.77-9.36c.74-2.52,2.77-8.1,5.95-8.1l59.47-.07,10.8,24.85,14.21,34.56,11.02,26.77,4.94,12.73,6.07,14.52,11.31.58c2.74.14,5.58,1.88,5.58,4.8l.02,20.23c0,2.24-2.99,5.19-5.61,5.2l-74.08.05c-1.53,0-5.44-1.55-5.44-3.31l-.02-25.47c4.17-1.28,6.64-1.35,13.36-1.76ZM982.78,302.3l-8.36-20.91-8.25-19.23-4.95,10.4-11.94,29.82,33.5-.08Z" />
        <path d="M189.48,311.24l.14,53.17c0,2.22-.5,4.41-1.82,6.84l-150.66-.03-.26-30.01,19.21-.86.12-80.06c-.39-.99-2.79-3.55-4.04-3.55l-15.19-.08.02-29.7h94.09s.27,29.72.27,29.72l-15.11-.02c-1.72,0-4.47,2.53-4.47,4.7l.09,79.57,40.4.14c.76-3.71.93-7.23.95-10.79l.11-19.01,36.17-.02Z" />
        <path d="M606.01,371.26c-1.99,0-3.53-.15-4.44-.64-1.09-.58-2.32-3.72-2.29-5.04l.57-24.14,17.94-1.09v-83.07s-18.49-1.03-18.49-1.03l.56-29.3h93.38s.09,29.67.09,29.67l-17.62,1.14.06,82.89,17.49.51-.37,30.04-86.9.06Z" />
      </g>
    </svg>
  );
}

function RtlLogo({ width = 85 }) {
  return (
    <svg
      width={width}
      viewBox="0 0 1488.08 551.45"
      fill="#fff"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
      aria-label="RTL"
    >
      <g>
        <path d="M661.9,239.79c-9.55,19.19-28.75,28.66-46.62,39.07,28.07,11.59,50.85,39.05,51.54,70.31l.28,114.82c.04,14.91,7.83,27.62,19.4,36.4l-94.79.02c-11.15-10.9-17.13-24.92-17.14-40.45l-.02-107.54c0-6.5-1.06-12.31-3.05-18.27-4.96-14.84-18.02-25.07-33.87-26.12l-20.56-.16v192.52s-97.91.03-97.91.03V68.79s119.77.01,119.77.01c17.33,0,33.59,1.62,50.37,4.88,19.45,4.35,38.65,10.75,53,24.72,4.36,4.54,7.2,9.44,9.97,15.09l.08-44.69h236.82s0,77.74,0,77.74h-67s0,353.79,0,353.79l-97.94.03V146.52s-57.03-.02-57.03-.02l2.44,12.03c1.41,20.88.96,41.53-2.44,62.26-1.07,6.51-2.24,12.87-5.29,19ZM573.37,177.67c-1.01-6.8-3.3-12.8-6.6-18.73-5.86-9.05-15.37-14.99-26.42-15.07l-23.26-.16v97.8s23.98-.14,23.98-.14c7.03-.04,13.53-2.36,19.17-6.19,15.08-11.57,15.86-39.23,13.14-57.5Z" />
        <polygon points="1083.33 422.64 1083.38 500.41 897.84 500.4 897.81 68.77 997.83 68.77 997.82 422.62 1083.33 422.64" />
      </g>
    </svg>
  );
}

/* — Logo Ouest France officiel (fourni par l'utilisateur, fillé en blanc) — */
function OuestFranceLogo({ width = 110 }) {
  return (
    <svg
      width={width}
      viewBox="0 0 1488.08 551.45"
      fill="#fff"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
      aria-label="Ouest France"
    >
      <g>
        <path d="M1343.81,276.5l.05,12.89-.53,6.98c-5.02,66.26-44.39,124.77-104.4,153.38-41.46,19.98-88.79,23.91-133.24,10.84v-107.09s120.72,0,120.72,0l-.03-18.02h-138.7s-.01,118.8-.01,118.8c-103.44-42.72-146.06-166.21-90.46-263.52,41.56-73.75,129.53-110.15,211.31-86.59l-.08,107.92h-120.75s.02,18.07.02,18.07h138.74s.07-119.64.07-119.64c69.78,27.29,114.43,93.47,117.29,165.98Z" />
        <path d="M318.56,383.13c8.36-4.02,16.65-5.64,25.49-7.05l49.89-7.93c8.87-1.41,13.02-10.07,12.48-17.94-.6-8.79-5.54-15.23-14.4-17.2-12.43-2.76-25.67-2.76-38.12-.06-11.24,2.82-18.6,11.54-17.78,23.26l-37.07-.94c.57-13.11,4.29-25.4,12.83-35.12,7.44-8.32,16.98-13.16,27.74-16.43,24.47-6.3,55.29-6.61,77.6,5.32,13.57,7.25,22.29,20.82,22.31,36.66l.12,123.01-31.52.11-.25-16.91c-22.62,20.48-53.87,27.61-82.76,18-15.83-5.26-26.81-18.21-29.66-34.44-3.77-21.48,2.52-42.45,23.08-52.34ZM329.61,420.53c-.46,11.19,5.67,19.9,16.62,22.41,26.06,5.97,59.12-8.53,59.82-26.79l1.12-28.98c-11.85,6.22-28.95,7.46-43.22,8.96-17.92,1.89-33.49,3.8-34.35,24.4Z" />
        <path d="M900.21,407.7l34.13-.2c-3.42,27.49-18.95,50.54-45.95,59.29-16.85,5.46-34.48,6.11-51.82,2.27-26.2-5.81-46.23-24.39-53.79-50.38-7.4-25.46-5.2-53.26,5.79-77.34,16.45-36.03,54.59-47.84,92.02-39.15,42.3,11,56.59,50.42,56.52,90.9h-124.34c.06,27.67,13.02,49.75,41.4,51.19,22.6,2.26,43.32-12.3,46.04-36.58ZM899.34,370.61c-.71-9.71-3.16-18.01-7.55-25.55-6.83-11.7-18.02-18.16-31.31-19.43-26.81-2.57-48.72,18.65-47.65,45.02l86.51-.04Z" />
        <path d="M664.06,210.47l33.35-.19c-1.52,10.05-4.1,18.72-8.4,27.47-16.61,32.55-56.5,41.96-90.46,33.82-25.93-6.22-45.55-25.2-52.98-51.08-7.52-26.18-4.75-55.01,7.62-79.26,17.39-34.1,54.92-44.84,91.13-36.08,41.22,11.25,55.8,49.76,55.73,90.72h-123.34c-.14,27.57,12.92,50.1,42.04,51.23,22.29,1.96,42.68-12.64,45.3-36.63ZM663.34,174.27c-.9-9.29-3.16-17.75-7.65-25.47-7.84-13.2-21.29-20.07-36.5-19.53-24.4.86-43.61,20.78-42.48,45.03l86.63-.03Z" />
        <path d="M357.95,231.29c-17.69,40.97-62.13,53.25-103.3,41.54-21.39-6.08-37.92-21.03-46.16-41.93-9.45-23.98-10.17-50.84-2.97-75.58,6.97-23.98,24.56-41.76,48.43-48.75,18.75-5.49,38.24-5.85,57.18-.96,22.13,5.71,39.42,20.72,47.89,42.17,10.54,26.67,10.3,57.17-1.08,83.5ZM280.89,248.98c14.75.93,27.71-4.71,36.31-16.39,18.28-24.84,18.85-58.08,1.54-83.58-8.44-12.44-21.74-18.57-36.67-17.96-16.44.67-30.44,8.8-38.48,23.19-11.4,20.4-11.63,50.19-.37,71.04,7.67,14.21,21.09,22.65,37.68,23.7Z" />
        <path d="M526.14,107.63l.02,166.49-34.2.18-.3-23.27c-11.69,18.07-30.48,27.65-51.77,26.86-38.17-1.42-59.84-19.53-61.54-58.5v-111.74s37.83,0,37.83,0l.03,112.48c1.03,9.19,3.54,17.63,10.57,23.45,7.64,6.31,17.41,7.59,27.15,7.18,26.39-1.1,35.94-23.04,36.16-48.3v-94.8s36.04-.02,36.04-.02Z" />
        <path d="M737.23,268.56c-17.4-5.58-28.96-18.55-31.85-35.86l-1.72-21.5h32.29s1.19,13.07,1.19,13.07c2.3,25.22,37.08,27.02,59.67,21.46,9.48-2.33,14.88-9.93,15.14-19.2.85-31.05-45.87-20.3-82.3-37.65-15.22-7.24-23.16-20.73-24.14-37.15-1.12-18.78,7.96-34.45,25.64-41.78,22.15-9.19,56.24-10.85,78.79-1.54,17.89,7.28,30.14,22.88,32.68,42.41l-36.59-1.69c-1.75-9.99-9.26-16.66-19.15-19.81-10.72-2.55-22.05-2.36-32.88-.5-8.96,2.04-14.76,8.05-15.15,16.44-.4,8.6,4.16,15.5,12.9,18.47l20.81,4.89,31.92,6.06c8.7,1.65,16.82,5.25,24.36,9.63,11.5,6.67,17.65,18.06,18.87,31.18,2.85,30.64-18.81,50.61-47.72,56.3-20.74,4.08-42.23,3.37-62.74-3.21Z" />
        <path d="M493.18,352.01c-2.41,6.56-3.94,13.29-3.95,20.17l-.08,96.61h-35.11s0-163.81,0-163.81l35.11-.1.04,21.35c18.33-23.38,40.09-35.53,69.78-26.31,24.09,7.48,39.57,26.73,40.99,52.48l.12,116.28-35.18.14v-101.58c-.51-21.04-6.15-37.43-27.66-40.38-18.99-2.6-37.16,6.34-44.07,25.15Z" />
        <path d="M692.14,443.51c24.79,1.61,37.01-14.39,42.36-37.75l35.86-.02c-3.65,30.7-23.04,56.82-54.27,63.56-16.04,3.46-32.18,2.76-47.96-1.75-22.8-6.52-39.78-23.28-47.12-45.99-12.62-39.02-5.69-91.61,32.47-113.54,23.47-13.49,52.07-14.78,76.8-4.57,21.79,9.76,37.07,28.8,39.25,52.74l-35.04.9c-3.46-19.58-20.94-32.67-40.76-30.43-19.08.02-34.28,11.49-39.92,29.81-5.7,18.53-5.63,38.78-.06,57.29,5.44,18.06,20.09,28.58,38.4,29.76Z" />
        <path d="M153.02,332.77v136.01s-34.25,0-34.25,0v-135.94s-26.92-.17-26.92-.17c.27-9.75.26-18.04-.01-27.74l26.86-.04.14-26.64c.1-17.97,14.21-34.28,32.44-34.4l35.95-.24.03,29.68-22.07.28c-6.52.08-11.77,5.35-11.89,11.84l-.38,20.37h34.33s0,27.89,0,27.89l-34.23-.9Z" />
        <path d="M935.36,245.45v25.18s-44.83-.04-44.83-.04c-12.36-3.78-19.56-14.46-20.95-27.4l-.03-111.16-27.04-.13v-24.27s27.05-.02,27.05-.02v-53.92s34.23.02,34.23.02v53.02s31.57.02,31.57.02v24.25s-31.59.96-31.59.96l.07,103.14c0,6.19,5.17,9.83,10.62,10.24l20.9.09Z" />
        <path d="M236.83,468.74l-31.56.06v-163.79s31.42-.15,31.42-.15l.37,27.89c10.03-18.56,27.7-31.14,48.95-31.36l15.72-.16v31.36s-17.6.29-17.6.29c-24.77.4-44.99,19.54-47.29,44.2v91.67Z" />
      </g>
    </svg>
  );
}

/* — Logos approximés en SVG/HTML (calibrés pour tenir dans la
 *   languette ≈ 33% de la largeur de la fiche, hauteur ≈ 48 px).
 */
export function MediaLogo({ kind, name, logoUrl, onLoad, width }) {
  // Si un logo image a été uploadé pour ce média, on l'utilise
  // directement (PNG / JPG / SVG). Il s'adapte à la zone disponible.
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name || "logo"}
        onLoad={onLoad}
        style={{
          display: "block",
          maxWidth: "100%",
          maxHeight: 48,
          width: "auto",
          height: "auto",
          objectFit: "contain",
        }}
      />
    );
  }
  switch (kind) {
    case "topo":
      return <TopoLogo width={width || 95} />;
    case "custom":
      // Fallback générique pour un média ajouté par l'utilisateur :
      // on affiche son nom en Syne capitales blanches.
      return (
        <span
          className="text-white"
          style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: 18,
            letterSpacing: "0.04em",
            lineHeight: 1.1,
            textTransform: "uppercase",
            wordBreak: "break-word",
          }}
        >
          {name || "MÉDIA"}
        </span>
      );
    case "llm":
      return (
        <span
          className="text-white"
          style={{
            fontFamily: "'Times New Roman', Georgia, serif",
            fontWeight: 700,
            fontStyle: "italic",
            fontSize: 11,
            lineHeight: 1.1,
            display: "block",
            maxWidth: "100%",
          }}
        >
          La Lettre
          <br />
          Du Musicien
        </span>
      );
    case "of":
      return <OuestFranceLogo width={width || 110} />;
    case "lm":
      return <LeMondeLogo width={width || 115} />;
    case "fig":
      return <LeFigaroLogo width={width || 130} />;
    case "rtl":
      return <RtlLogo width={width || 85} />;
    default:
      return null;
  }
}

/* — Intercalaire MÉDIA — bande couleur, languette/logo à gauche,
 *   notch sur le coin haut-droit pour effet "onglet de classeur".
 */
// Estimation de la largeur rendue d'un logo média (en px de viewBox)
// pour pouvoir dimensionner la languette autour de lui.
function estimateLogoWidth(media) {
  if (media.logoUrl) {
    // Logo uploadé : on prévoit une largeur par défaut généreuse ;
    // une mesure DOM précise est faite ensuite via le ref pour ajuster.
    return 130;
  }
  switch (media.logoStyle) {
    case "topo":
      return 95;
    case "lm":
      return 115;
    case "fig":
      return 130;
    case "rtl":
      return 85;
    case "of":
      return 110;
    case "llm":
      // texte serif italique 11 px sur 2 lignes
      return 100;
    case "custom":
      // texte Syne capitales fontSize 18, ~ 11 px par char.
      // On clamp pour éviter un débordement total.
      return Math.min(220, Math.max(70, (media.name?.length || 8) * 11));
    default:
      return 110;
  }
}

function MediaSheet({ media, onClick, zIndex, noBottomShadow = false }) {
  // ── Languette adaptative ──────────────────────────────────
  // Le SVG est rendu dans un viewBox 0 0 363 160 puis étiré
  // au container (preserveAspectRatio="none"). On compose donc
  // la languette dans les unités de ce viewBox.
  const logoRef = useRef(null);
  const [measuredLogoW, setMeasuredLogoW] = useState(null);

  // Pour les logos uploadés (image), on mesure la largeur réelle
  // rendue dès que l'image est chargée pour coller au plus près.
  useEffect(() => {
    setMeasuredLogoW(null); // reset quand le media change
  }, [media.logoUrl, media.logoStyle, media.name]);

  const onLogoReady = () => {
    if (logoRef.current) {
      const rect = logoRef.current.getBoundingClientRect();
      // largeur en px → on la convertit en unités du viewBox (363) en
      // se basant sur la largeur du container.
      const parent = logoRef.current.parentElement?.parentElement;
      const parentRect = parent?.getBoundingClientRect();
      if (parentRect && parentRect.width > 0) {
        const scale = 363 / parentRect.width;
        setMeasuredLogoW(rect.width * scale);
      }
    }
  };

  const PADDING_LEFT = 14;
  const PADDING_INNER_RIGHT = 12;
  const logoW = measuredLogoW ?? estimateLogoWidth(media);
  // x du coin haut-droit de la languette dans le viewBox
  const tabRightInner = Math.min(
    280,
    Math.max(80, PADDING_LEFT + logoW + PADDING_INNER_RIGHT)
  );
  const DIAG_DX = 40;
  const bodyTopX = tabRightInner + DIAG_DX + 10;

  const pathD = `
    M 7 0
    L ${tabRightInner} 0
    Q ${tabRightInner + 6} 0 ${tabRightInner + 10} 4
    L ${tabRightInner + DIAG_DX} 47
    Q ${tabRightInner + DIAG_DX + 4} 51 ${bodyTopX} 51
    L 356 51
    Q 363 51 363 58
    L 363 153
    Q 363 160 356 160
    L 7 160
    Q 0 160 0 153
    L 0 7
    Q 0 0 7 0
    Z
  `;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Voir la fiche média ${media.name}`}
      className="block w-full text-left transition-transform duration-200 ease-out hover:-translate-y-1 focus:outline-none"
      // -51 px : remonte la fiche média de toute la hauteur de sa languette
      // pour que le haut du corps colle au bas de la dernière fiche rédacteur
      // (plus de vide laissant voir le fond violet).
      style={{ marginTop: -51, position: "relative", zIndex }}
    >
      <div
        style={{
          height: 160,
          position: "relative",
          // pas d'ombre pour le dernier média : la couleur reste
          // continue jusqu'en bas (l'extension a la même couleur, donc
          // une ombre tomberait inutilement sur du même fond).
          filter: noBottomShadow
            ? "none"
            : "drop-shadow(0 10px 14px rgba(108, 99, 255, 0.28)) drop-shadow(0 4px 6px rgba(0,0,0,0.22))",
        }}
      >
        <svg
          viewBox="0 0 363 160"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, display: "block" }}
        >
          <path fill={media.color} d={pathD} />
        </svg>
        {/* Logo posé sur la languette */}
        <div
          style={{
            position: "relative",
            paddingLeft: 14,
            paddingTop: 8,
            display: "flex",
            alignItems: "flex-start",
            // limite la largeur du logo à la zone de la languette
            // (au-delà, le contenu serait clippé par la diagonale)
            maxWidth: "70%",
          }}
        >
          <div ref={logoRef} style={{ display: "inline-block" }}>
            <MediaLogo
              kind={media.logoStyle}
              name={media.name}
              logoUrl={media.logoUrl}
              onLoad={onLogoReady}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

/* — Intercalaire RÉDACTEUR — crème, aligné à droite, languette à gauche
 *   (le coin bas-gauche est rogné pour évoquer l'onglet de classeur).
 */
function ContactSheet({ contact, onClick, zIndex, isFavorite = false }) {
  // dégradé du fond, défini comme variables pour l'SVG
  const gradId = `contact-grad-${zIndex}`;

  // ── Languette adaptative ────────────────────────────────────
  // Cascadia Code est monospace : chaque caractère ≈ 7.8 px à 13 px.
  // On calcule la largeur nécessaire du dessus de la languette pour
  // contenir « Prénom NOM » + l'étoile éventuelle + un padding intérieur.
  const fullName = `${contact.prenom} ${contact.nom}`;
  const CHAR_PX = 7.8;
  const STAR_PX = isFavorite ? 18 : 0; // étoile + gap
  const PADDING_RIGHT = 14; // marge intérieure droite de la languette
  const PADDING_INNER_LEFT = 10; // espace avant la courbe d'entrée
  const tabTopWidth = fullName.length * CHAR_PX + STAR_PX + PADDING_RIGHT + PADDING_INNER_LEFT;

  // Repères dans le viewBox 0 0 363 110
  const TAB_RIGHT = 356; // bord intérieur droit (7 px réservés au rayon)
  const DIAG_DX = 40; // largeur horizontale de la diagonale
  // x où le dessus de la languette commence (à gauche)
  // borné pour qu'on garde une diagonale et un corps lisibles
  const tabInnerX = Math.max(140, Math.min(310, TAB_RIGHT - tabTopWidth));
  const bodyTopX = tabInnerX - DIAG_DX;

  // Construction du path SVG paramétré
  const pathD = `
    M ${TAB_RIGHT} 0
    L ${tabInnerX} 0
    Q ${tabInnerX - 6} 0 ${tabInnerX - 10} 4
    L ${bodyTopX + 10} 28
    Q ${bodyTopX + 6} 32 ${bodyTopX} 32
    L 7 32
    Q 0 32 0 39
    L 0 103
    Q 0 110 7 110
    L 356 110
    Q 363 110 363 103
    L 363 7
    Q 363 0 356 0
    Z
  `;
  return (
    <div
      className="w-full"
      style={{
        marginTop: -36,
        position: "relative",
        zIndex,
        paddingLeft: 3,
        paddingRight: 3,
      }}
    >
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left transition-transform duration-200 ease-out hover:-translate-y-0.5 focus:outline-none"
        style={{
          // hauteur réduite pour que les fiches prennent moins de place
          height: 88,
          position: "relative",
          // ombre plus marquée pour bien détacher chaque fiche
          filter:
            "drop-shadow(0 14px 14px rgba(0, 0, 0, 0.32)) drop-shadow(0 4px 6px rgba(0,0,0,0.18))",
        }}
      >
        {/* Forme : même découpe que la fiche média, mais miroir.
            ─ languette en haut-droite (≈ 33 % large)
            ─ découpe diagonale descendant vers la gauche
            ─ angles arrondis (r ≈ 7 px)
        */}
        <svg
          viewBox="0 0 363 110"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, display: "block" }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="72%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#E4E4E4" />
            </linearGradient>
          </defs>
          <path fill={`url(#${gradId})`} d={pathD} />
        </svg>
        {/* Nom calé dans la languette (haut-droite) — remonté pour
            apparaître au niveau de la languette */}
        <div
          style={{
            position: "absolute",
            top: 9,
            right: 14,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <span
            className="whitespace-nowrap text-black inline-flex items-center gap-1.5"
            style={{
              fontFamily:
                "'Cascadia Code', 'Cascadia Mono', ui-monospace, monospace",
              fontWeight: 400,
              fontSize: 13,
              lineHeight: 1.1,
            }}
          >
            {isFavorite && (
              <Star
                size={13}
                fill="#FFBD00"
                stroke="#FFBD00"
                aria-label="Favori"
              />
            )}
            <span>
              {contact.prenom}{" "}
              <span style={{ fontWeight: 700 }}>{contact.nom}</span>
            </span>
          </span>
        </div>
      </button>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Fiche détail rédacteur
 *  - intercalaire couleur média en haut-gauche (même silhouette)
 *  - carte blanche avec coordonnées, tags, suivi et stats
 *  - icônes : LinkedIn, Star, Phone, Send, Mail, Pencil
 * ──────────────────────────────────────────────────────────── */

const TAG_PRESSE_COLORS = {
  "presse écrite": "#4ADE80",
  radio: "#FB923C",
  tv: "#60A5FA",
  web: "#A78BFA",
};

// Détails par défaut affichés sur la fiche d'un rédacteur si l'objet
// contact n'a pas de propriété `details` propre. Pour Lisa DINE on
// surcharge plus bas afin de coller à la maquette.
const DEFAULT_DETAILS = {
  type: "presse écrite",
  secteur: "culture",
  pigesTotal: 12,
  themes: [
    { name: "culture", sent: 2, total: 4 },
    { name: "territoire", sent: 6, total: 8 },
  ],
};

/* — Mini timeline reprise du dashboard, en plus petit — */
function MiniTimeline() {
  const W = 320;
  const H = 60;
  const padX = 8;
  const usable = W - padX * 2;
  const row0Y = 14;
  const row1Y = 26;
  const axisY = 46;
  const x = (p) => padX + p * usable;

  const segments = [
    { row: 0, from: 0.04, to: 0.18, color: "#FFBD00", crossAtEnd: true },
    { row: 0, from: 0.5, to: 0.6, color: "#FFBD00", crossAtEnd: true },
    { row: 1, from: 0.25, to: 0.4, color: "#8C58FA", checkAtEnd: true, blueDot: true },
    { row: 1, from: 0.66, to: 0.78, color: "#8C58FA", checkAtEnd: true, blueDot: true },
    { row: 0, from: 0.2, to: 0.32, color: "#888", fade: true },
  ];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none">
      {segments.map((s, i) => {
        const y = s.row === 0 ? row0Y : row1Y;
        return (
          <g key={i}>
            <line
              x1={x(s.from)}
              y1={y}
              x2={x(s.to)}
              y2={y}
              stroke={s.color}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity={s.fade ? 0.6 : 1}
            />
            <circle cx={x(s.from)} cy={y} r="3.5" fill={s.color} />
            {s.crossAtEnd && (
              <g>
                <circle cx={x(s.to)} cy={y} r="4" fill={s.color} />
                <path
                  d={`M${x(s.to) - 1.6} ${y - 1.6} L${x(s.to) + 1.6} ${y + 1.6} M${x(s.to) + 1.6} ${y - 1.6} L${x(s.to) - 1.6} ${y + 1.6}`}
                  stroke="white"
                  strokeWidth="1.1"
                />
              </g>
            )}
            {s.checkAtEnd && (
              <g>
                <circle cx={x(s.to)} cy={y} r="4" fill={s.color} />
                <path
                  d={`M${x(s.to) - 1.8} ${y} L${x(s.to) - 0.4} ${y + 1.4} L${x(s.to) + 1.8} ${y - 1.4}`}
                  stroke="white"
                  strokeWidth="1.2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
            {s.blueDot && <circle cx={x(s.to) + 8} cy={y} r="3.5" fill="#3B82F6" />}
          </g>
        );
      })}
      {/* axe */}
      <line x1={padX} y1={axisY} x2={W - 4} y2={axisY} stroke="black" strokeWidth="2.2" />
      <polygon
        points={`${W - 8},${axisY - 6} ${W - 2},${axisY} ${W - 8},${axisY + 6}`}
        fill="black"
      />
      {[0.06, 0.3, 0.5, 0.72].map((p, i) => (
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
        y={axisY + 12}
        fontFamily="'Cascadia Code', monospace"
        fontSize="9"
        fill="black"
      >
        Juil
      </text>
      <text
        x={W - 30}
        y={axisY + 12}
        fontFamily="'Cascadia Code', monospace"
        fontSize="9"
        fill="black"
      >
        Aoû
      </text>
    </svg>
  );
}

/* — Onglet média en tête de fiche (réutilise la silhouette MediaSheet).
 *   Cliquable : renvoie vers la fiche média.
 */
function MediaTabHeader({ media, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-label={onClick ? `Voir la fiche média ${media.name}` : undefined}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "55%",
        height: 92,
        filter:
          "drop-shadow(0 6px 10px rgba(108, 99, 255, 0.28)) drop-shadow(0 2px 4px rgba(0,0,0,0.18))",
        background: "transparent",
        border: 0,
        padding: 0,
        cursor: onClick ? "pointer" : "default",
        transition: "transform 200ms ease",
      }}
      className={onClick ? "active:scale-[0.97]" : undefined}
    >
      <svg
        viewBox="0 0 200 92"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        style={{ display: "block" }}
      >
        <path
          fill={media.color}
          d="
            M 7 0
            L 156 0
            Q 162 0 166 4
            L 188 60
            Q 192 65 198 65
            L 7 65
            Q 0 65 0 58
            L 0 7
            Q 0 0 7 0
            Z
          "
        />
      </svg>
      {/* Logo placé sur la languette */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          maxWidth: "90%",
          maxHeight: 48,
          overflow: "hidden",
        }}
      >
        <MediaLogo kind={media.logoStyle} name={media.name} logoUrl={media.logoUrl} />
      </div>
    </Tag>
  );
}

/* — Pill colorée (tags type/secteur) — */
function Pill({ children, color, dark = false }) {
  return (
    <span
      style={{
        background: color,
        color: dark ? "white" : "black",
        borderRadius: 9999,
        padding: "6px 18px",
        fontFamily: "'Cascadia Code', 'Cascadia Mono', monospace",
        fontSize: 14,
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function ThemeBar({ name, sent, total }) {
  const pct = Math.min(100, Math.max(0, (sent / total) * 100));
  return (
    <div className="mt-4">
      <div
        className="flex items-baseline justify-between mb-1"
        style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 16 }}
      >
        <span>{name}</span>
        <span>
          {sent}/{total}
        </span>
      </div>
      <div
        className="w-full overflow-hidden flex"
        style={{ height: 14, borderRadius: 999, background: "#FFBD00" }}
      >
        <div style={{ width: `${pct}%`, background: "#8C58FA", height: "100%" }} />
        {/* zone grise = restant non envoyé */}
        {sent < total - 1 && (
          <div
            style={{
              width: `${((total - sent - 1) / total) * 100}%`,
              background: "#D1D5DB",
              height: "100%",
            }}
          />
        )}
      </div>
    </div>
  );
}

function ContactDetailView({ contact, media, onClose, isFavorite, onToggleFavorite, onDelete, onOpenMedia, onShareFiche }) {
  const d = { ...DEFAULT_DETAILS, ...(contact.details || {}) };
  const typeColor = TAG_PRESSE_COLORS[d.type] || "#4ADE80";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ maxWidth: 430, margin: "0 auto", background: "#8C58FA" }}
    >
      {/* Header (sticky, identique à l'app) */}
      <div className="sticky top-0 z-50 flex items-center justify-between px-5 pt-12 pb-4 bg-white">
        <button
          onClick={onClose}
          aria-label="Retour"
          className="w-11 h-11 rounded-full border-[2px] border-black flex items-center justify-center"
        >
          <ArrowLeft size={22} strokeWidth={2.2} />
        </button>
        <h1 className="font-display text-[20px] font-bold text-black tracking-wide">
          Contacts
        </h1>
        <div className="relative">
          <Bell size={28} strokeWidth={2} className="text-black" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full" />
        </div>
      </div>

      {/* Corps : fond quadrillé violet */}
      <div className="flex-1 brev-grid overflow-y-auto px-3 pt-5 pb-28">
        <div style={{ position: "relative", paddingTop: 70 }}>
          {/* Languette du média qui sort en haut-gauche */}
          <MediaTabHeader media={media} onClick={onOpenMedia} />

          {/* Carte blanche principale */}
          <div
            className="bg-white relative"
            style={{
              borderRadius: 7,
              padding: "28px 18px 22px",
              boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
              zIndex: 1,
            }}
          >
            {/* LinkedIn + Star en haut-droite */}
            <div
              className="absolute flex items-center gap-2"
              style={{ top: 16, right: 16 }}
            >
              <button
                aria-label="LinkedIn"
                className="w-9 h-9 rounded flex items-center justify-center"
                style={{ background: "#B7B7B7" }}
              >
                {/* logo LinkedIn (inline, lucide v1 ne l'expose pas) */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                  <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.27 2.38 4.27 5.47v6.27zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.21 0 22.23 0z" />
                </svg>
              </button>
              <button
                aria-label={isFavorite ? "Retirer des favoris" : "Mettre en favori"}
                aria-pressed={isFavorite}
                onClick={onToggleFavorite}
                className="w-9 h-9 flex items-center justify-center transition-transform active:scale-90"
              >
                <Star
                  size={30}
                  fill={isFavorite ? "#FFBD00" : "#9CA3AF"}
                  stroke={isFavorite ? "#FFBD00" : "#9CA3AF"}
                />
              </button>
            </div>

            {/* Prénom / NOM */}
            <p
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 30,
                fontWeight: 400,
                color: "black",
                lineHeight: 1,
                marginTop: 24,
              }}
            >
              {contact.prenom}
            </p>
            <p
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 54,
                fontWeight: 700,
                color: "black",
                lineHeight: 1,
                marginTop: 6,
                letterSpacing: "-0.01em",
              }}
            >
              {contact.nom}
            </p>

            {/* Tags + bouton éditer */}
            <div className="flex items-center gap-2 mt-5">
              <Pill color={typeColor}>{d.type}</Pill>
              <Pill color="#FFBD00">{d.secteur}</Pill>
              <button
                aria-label="Éditer"
                className="ml-auto w-10 h-10 rounded-full border border-black flex items-center justify-center"
              >
                <Pencil size={16} strokeWidth={2.4} />
              </button>
            </div>

            {/* Téléphone + bouton envoyer */}
            <div className="flex items-center gap-2 mt-4">
              <div
                className="flex-1 flex items-center gap-3 px-4"
                style={{
                  border: "1px solid black",
                  borderRadius: 9999,
                  height: 48,
                }}
              >
                <Phone size={20} strokeWidth={2.6} />
                <span
                  style={{
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 16,
                  }}
                >
                  {contact.tel}
                </span>
              </div>
              <button
                aria-label="Partager cette fiche en DM"
                onClick={() => onShareFiche && onShareFiche(contact, media)}
                className="w-12 h-12 rounded-full flex items-center justify-center transition-transform active:scale-95"
                style={{ background: "#C5BDFB", cursor: "pointer" }}
              >
                <Send size={20} className="text-black" />
              </button>
            </div>

            {/* Email */}
            <div
              className="flex items-center gap-3 mt-3 px-4"
              style={{
                border: "1px solid black",
                borderRadius: 9999,
                height: 48,
              }}
            >
              <Mail size={20} strokeWidth={2.6} />
              <span
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 16,
                }}
              >
                {contact.email}
              </span>
            </div>

            {/* Mini timeline encadrée */}
            <div
              className="mt-5 px-3 py-3"
              style={{
                border: "1px solid black",
                borderRadius: 14,
              }}
            >
              <MiniTimeline />
            </div>

            {/* Piges envoyées : suivi par thème */}
            <div
              className="mt-3 px-4 py-4"
              style={{
                border: "1px solid black",
                borderRadius: 14,
              }}
            >
              <p
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 22,
                  fontWeight: 400,
                  color: "black",
                }}
              >
                {d.pigesTotal} piges envoyées
              </p>
              {d.themes.map((t, i) => (
                <ThemeBar key={i} name={t.name} sent={t.sent} total={t.total} />
              ))}
            </div>

            {/* Notes supplémentaires (affichées seulement si renseignées) */}
            {d.notes && (
              <div
                className="mt-3 px-4 py-4"
                style={{ border: "1px solid black", borderRadius: 14 }}
              >
                <p
                  style={{
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 14,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  Notes
                </p>
                <p
                  style={{
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 13,
                    lineHeight: 1.45,
                    whiteSpace: "pre-wrap",
                    color: "#1f2937",
                  }}
                >
                  {d.notes}
                </p>
              </div>
            )}

            {/* Bouton supprimer ce rédacteur du carnet */}
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    `Retirer ${contact.prenom} ${contact.nom} du carnet ?`
                  )
                ) {
                  onDelete && onDelete();
                }
              }}
              className="w-full mt-4 py-3 transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
              style={{
                background: "transparent",
                border: "1px solid #EF4444",
                color: "#EF4444",
                borderRadius: 9999,
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <Trash size={16} />
              Retirer du carnet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Fiche détail média (collaborative)
 *  - grand logo en tête + silhouette du dossier média
 *  - jour(s) de conférence (chips Lundi → Dimanche)
 *  - tarifs (Salaire / Droits d'auteur / Autres)
 *  - guide de la pige / ours (lien)
 *  - chaque info a une jauge de confiance "validation par la
 *    communauté" : tap pour valider, long-tap pour invalider
 *    (state local — à brancher sur le backend collaboratif plus tard)
 * ──────────────────────────────────────────────────────────── */

const DAYS = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];

const DEFAULT_MEDIA_DETAILS = {
  jourConference: [],
  tarifs: [],
  guideUrl: "",
};

/* Données mock pour le prototype — placeholders plausibles, pas
 * des barèmes officiels. À remplacer par les vraies fiches saisies
 * collaborativement par les pigistes une fois le backend en place. */
const MEDIA_DETAILS_BY_ID = {
  lm: {
    jourConference: ["Mardi", "Vendredi"],
    tarifs: [
      {
        label: "Salaire",
        amount: "498 €",
        unit: "net / 6 feuillets",
        votes: { up: 17, down: 3 },
      },
      {
        label: "Droits d'auteur",
        amount: "125,5 €",
        unit: "net / photo",
        votes: { up: 9, down: 6 },
      },
    ],
    guideUrl: "l-organigramme-du-monde-de-la-redaction",
    daysVotes: { up: 21, down: 2 },
    guideVotes: { up: 11, down: 1 },
  },
  fig: {
    jourConference: ["Lundi", "Jeudi"],
    tarifs: [
      {
        label: "Salaire",
        amount: "430 €",
        unit: "net / 5 feuillets",
        votes: { up: 14, down: 5 },
      },
      {
        label: "Droits d'auteur",
        amount: "110 €",
        unit: "net / photo",
        votes: { up: 8, down: 4 },
      },
      {
        label: "Pige web",
        amount: "180 €",
        unit: "net / article",
        votes: { up: 6, down: 9 },
      },
    ],
    guideUrl: "ours-redaction-lefigaro",
    daysVotes: { up: 13, down: 4 },
    guideVotes: { up: 7, down: 2 },
  },
  of: {
    jourConference: ["Mercredi"],
    tarifs: [
      {
        label: "Salaire",
        amount: "320 €",
        unit: "net / 4 feuillets",
        votes: { up: 22, down: 1 },
      },
      {
        label: "Brève régionale",
        amount: "65 €",
        unit: "net / pige",
        votes: { up: 15, down: 8 },
      },
    ],
    guideUrl: "guide-pige-ouest-france",
    daysVotes: { up: 19, down: 0 },
    guideVotes: { up: 10, down: 3 },
  },
  rtl: {
    jourConference: ["Lundi", "Mercredi", "Vendredi"],
    tarifs: [
      {
        label: "Chronique radio",
        amount: "260 €",
        unit: "net / sujet",
        votes: { up: 12, down: 2 },
      },
      {
        label: "Reportage long",
        amount: "540 €",
        unit: "net / format",
        votes: { up: 9, down: 3 },
      },
    ],
    guideUrl: "rtl-charte-pigistes",
    daysVotes: { up: 16, down: 1 },
    guideVotes: { up: 5, down: 4 },
  },
  topo: {
    jourConference: ["Jeudi"],
    tarifs: [
      {
        label: "Reportage BD",
        amount: "1 200 €",
        unit: "net / planche × 8",
        votes: { up: 18, down: 2 },
      },
      {
        label: "Texte d'enquête",
        amount: "0,12 €",
        unit: "/ signe",
        votes: { up: 11, down: 1 },
      },
    ],
    guideUrl: "topo-tarifs-pigistes",
    daysVotes: { up: 9, down: 0 },
    guideVotes: { up: 8, down: 0 },
  },
  llm: {
    jourConference: ["Mardi"],
    tarifs: [
      {
        label: "Critique",
        amount: "180 €",
        unit: "net / article",
        votes: { up: 7, down: 1 },
      },
      {
        label: "Portrait",
        amount: "240 €",
        unit: "net / format",
        votes: { up: 5, down: 2 },
      },
    ],
    guideUrl: "lalettredumusicien-bareme",
    daysVotes: { up: 8, down: 1 },
    guideVotes: { up: 4, down: 0 },
  },
};

/* Widget de vote collaboratif :
 *  - deux boutons tactiles 👍 / 👎 avec leur compteur
 *  - une jauge horizontale au-dessus qui matérialise le score
 *      (jaune #FFCF33 quand négatif, violet #8C58FA quand positif)
 *  - mémorise le vote de l'utilisateur (`myVote`) pour highlight et
 *    pour éviter qu'il vote deux fois dans le même sens
 */
function VoteWidget({ votes = { up: 0, down: 0 }, myVote = null, onVote, size = "md" }) {
  const up = votes.up || 0;
  const down = votes.down || 0;
  const total = up + down;
  // ratio centré sur 0 : -1 (tout en down) → +1 (tout en up). 0 = neutre.
  const score = total === 0 ? 0 : (up - down) / total;
  const positive = score >= 0;
  const fillPct = total === 0 ? 50 : Math.round((up / total) * 100);
  const gaugeColor = positive ? "#8C58FA" : "#FFCF33";
  const dims =
    size === "sm"
      ? { gaugeH: 4, btnH: 22, btnPx: 8, font: 11 }
      : { gaugeH: 5, btnH: 26, btnPx: 9, font: 12 };

  return (
    <div className="inline-flex flex-col items-stretch gap-1">
      {/* Jauge horizontale */}
      <div
        className="relative overflow-hidden"
        style={{
          height: dims.gaugeH,
          background: "rgba(255,255,255,0.32)",
          borderRadius: 999,
        }}
        aria-hidden
      >
        <span
          className="absolute top-0 left-0 bottom-0"
          style={{
            width: `${fillPct}%`,
            background: gaugeColor,
            transition: "width 220ms ease, background 220ms ease",
          }}
        />
      </div>
      {/* Boutons +/- avec compteur */}
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onVote && onVote("down");
          }}
          aria-label="Pas d'accord"
          className="inline-flex items-center gap-1 transition-transform active:scale-90"
          style={{
            background:
              myVote === "down" ? "#FFCF33" : "rgba(255,255,255,0.22)",
            color: myVote === "down" ? "#000" : "#fff",
            borderRadius: 999,
            height: dims.btnH,
            padding: `0 ${dims.btnPx}px`,
            fontFamily: "'Cascadia Code', monospace",
            fontSize: dims.font,
            fontWeight: 600,
          }}
        >
          <ThumbIcon down size={dims.font + 2} />
          {down}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onVote && onVote("up");
          }}
          aria-label="D'accord"
          className="inline-flex items-center gap-1 transition-transform active:scale-90"
          style={{
            background:
              myVote === "up" ? "#8C58FA" : "rgba(255,255,255,0.22)",
            color: "#fff",
            borderRadius: 999,
            height: dims.btnH,
            padding: `0 ${dims.btnPx}px`,
            fontFamily: "'Cascadia Code', monospace",
            fontSize: dims.font,
            fontWeight: 600,
          }}
        >
          <ThumbIcon size={dims.font + 2} />
          {up}
        </button>
      </div>
    </div>
  );
}

/* Mini icône pouce levé / baissé (inline SVG) */
function ThumbIcon({ down = false, size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ transform: down ? "rotate(180deg)" : "none" }}
    >
      <path d="M2 21V10h3v11H2zm7 0c-.6 0-1-.4-1-1V11l4.5-7.5c.4-.6 1.2-.7 1.8-.4.4.2.7.7.7 1.1V9h5.8c.7 0 1.3.6 1.3 1.3l-1.8 8.5c-.2.7-.8 1.2-1.6 1.2H9z" />
    </svg>
  );
}

function DayChip({ day, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 transition-transform active:scale-95"
    >
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: selected
            ? "rgba(255,255,255,0.55)"
            : "rgba(255,255,255,0.18)",
        }}
      />
      <span
        className="text-white"
        style={{
          fontFamily: "'Cascadia Code', monospace",
          fontSize: 11,
          opacity: 0.95,
        }}
      >
        {day}
      </span>
    </button>
  );
}

function TarifRow({ tarif, myVote, onVote }) {
  return (
    <div
      className="flex items-center justify-between px-4 py-3"
      style={{
        background: "rgba(255,255,255,0.18)",
        borderRadius: 18,
      }}
    >
      <div className="flex-1 min-w-0">
        <p
          className="text-white whitespace-nowrap"
          style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
        >
          {tarif.amount}{" "}
          <span style={{ opacity: 0.85 }}>{tarif.unit}</span>
        </p>
        <p
          className="text-white"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 11,
            opacity: 0.85,
          }}
        >
          {tarif.label}
        </p>
      </div>
      <VoteWidget votes={tarif.votes} myVote={myVote} onVote={onVote} size="sm" />
    </div>
  );
}

function MediaInfoCard({ title, children, vote }) {
  return (
    <div className="relative mt-4 px-3 pt-5 pb-3">
      {/* étiquette du titre, en pill blanc semi-transparent */}
      <span
        className="absolute -top-3 left-3 px-3 py-1 text-white"
        style={{
          background: "rgba(255,255,255,0.22)",
          borderRadius: 9999,
          fontFamily: "'Syne', sans-serif",
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        {title}
      </span>
      {children}
      {vote && (
        <div className="flex justify-end mt-3">{vote}</div>
      )}
    </div>
  );
}

function MediaDetailView({ media, onClose, onDelete }) {
  // Source des détails :
  //  1. media.details si fourni (médias créés par l'utilisateur)
  //  2. MEDIA_DETAILS_BY_ID matché sur le nom (médias de base)
  //  3. valeurs par défaut sinon
  const detailsKey = (() => {
    if (media.name === "Le Monde") return "lm";
    if (media.name === "LE FIGARO") return "fig";
    if (media.name === "TOPO") return "topo";
    if (media.name === "RTL") return "rtl";
    if (media.name === "ouest france") return "of";
    if (media.name === "La Lettre Du Musicien") return "llm";
    return null;
  })();
  const baseDetails =
    media.details ||
    (detailsKey && MEDIA_DETAILS_BY_ID[detailsKey]) ||
    DEFAULT_MEDIA_DETAILS;

  // — State local pour le mode collaboratif —
  //  jourConference : jours sélectionnés
  //  tarifs : avec leur votes {up, down}
  //  daysVotes / guideVotes : votes pour ces infos
  //  myVote*  : direction du vote de l'utilisateur courant
  const [jourConference, setJourConference] = useState(
    new Set(baseDetails.jourConference)
  );
  const [tarifs, setTarifs] = useState(baseDetails.tarifs || []);
  const [daysVotes, setDaysVotes] = useState(
    baseDetails.daysVotes || { up: 0, down: 0 }
  );
  const [guideVotes, setGuideVotes] = useState(
    baseDetails.guideVotes || { up: 0, down: 0 }
  );
  const [myVotes, setMyVotes] = useState({}); // { [infoKey]: 'up' | 'down' | null }

  const toggleDay = (day) => {
    setJourConference((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  // Applique un vote : si même direction → annule, sinon switch, sinon ajoute.
  const applyVote = (current, prev, dir) => {
    const next = { up: current.up, down: current.down };
    if (prev === dir) {
      next[dir] = Math.max(0, next[dir] - 1);
      return [next, null];
    }
    if (prev) next[prev] = Math.max(0, next[prev] - 1);
    next[dir] += 1;
    return [next, dir];
  };

  const voteDays = (dir) => {
    const [next, my] = applyVote(daysVotes, myVotes.days, dir);
    setDaysVotes(next);
    setMyVotes((m) => ({ ...m, days: my }));
  };
  const voteGuide = (dir) => {
    const [next, my] = applyVote(guideVotes, myVotes.guide, dir);
    setGuideVotes(next);
    setMyVotes((m) => ({ ...m, guide: my }));
  };
  const voteTarif = (i, dir) => {
    const cur = tarifs[i].votes || { up: 0, down: 0 };
    const [next, my] = applyVote(cur, myVotes[`t-${i}`], dir);
    setTarifs((prev) =>
      prev.map((t, idx) => (idx === i ? { ...t, votes: next } : t))
    );
    setMyVotes((m) => ({ ...m, [`t-${i}`]: my }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ maxWidth: 430, margin: "0 auto", background: "#8C58FA" }}
    >
      {/* Header */}
      <div className="sticky top-0 z-50 flex items-center justify-between px-5 pt-12 pb-4 bg-white">
        <button
          onClick={onClose}
          aria-label="Retour"
          className="w-11 h-11 rounded-full border-[2px] border-black flex items-center justify-center"
        >
          <ArrowLeft size={22} strokeWidth={2.2} />
        </button>
        <h1 className="font-display text-[20px] font-bold text-black tracking-wide">
          Contacts
        </h1>
        <div className="relative">
          <Bell size={28} strokeWidth={2} className="text-black" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full" />
        </div>
      </div>

      {/* Corps : grille violet derrière, fiche dossier média devant */}
      <div className="flex-1 brev-grid overflow-y-auto pb-8">
        {/* Silhouette de la fiche dossier média (même découpe que les
            intercalaires du classeur, mais en grand) */}
        <div className="relative px-3 pt-3">
          <div
            style={{
              position: "relative",
              filter:
                "drop-shadow(0 10px 14px rgba(108, 99, 255, 0.28)) drop-shadow(0 4px 6px rgba(0,0,0,0.18))",
            }}
          >
            {/* SVG en position absolue qui dessine la silhouette de la fiche */}
            <svg
              viewBox="0 0 363 1000"
              preserveAspectRatio="none"
              width="100%"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                display: "block",
                zIndex: 0,
              }}
            >
              <path
                fill={media.color}
                d="
                  M 7 0
                  L 116 0
                  Q 122 0 126 4
                  L 156 47
                  Q 160 51 166 51
                  L 356 51
                  Q 363 51 363 58
                  L 363 993
                  Q 363 1000 356 1000
                  L 7 1000
                  Q 0 1000 0 993
                  L 0 7
                  Q 0 0 7 0
                  Z
                "
              />
            </svg>

            {/* Contenu de la fiche, posé au-dessus */}
            <div
              className="relative"
              style={{ zIndex: 1, padding: "70px 18px 22px" }}
            >
              {/* Grand logo du média, centré */}
              <div className="flex items-center justify-center pt-6 pb-10">
                {/* Le logo SVG accepte une prop width — on lui donne une grande
                    taille pour cet écran. */}
                <BigMediaLogo media={media} />
              </div>

              {/* Bloc : Jour de conférence de la rédaction */}
              <MediaInfoCard
                title="Jour de conférence de la rédaction"
                vote={
                  <VoteWidget
                    votes={daysVotes}
                    myVote={myVotes.days}
                    onVote={voteDays}
                  />
                }
              >
                <div className="flex justify-between items-end gap-1 mt-2">
                  {DAYS.map((day) => (
                    <DayChip
                      key={day}
                      day={day}
                      selected={jourConference.has(day)}
                      onClick={() => toggleDay(day)}
                    />
                  ))}
                </div>
              </MediaInfoCard>

              {/* Bloc : Tarifs */}
              <MediaInfoCard title="Tarifs">
                <div className="space-y-2 mt-2">
                  {tarifs.length === 0 && (
                    <p
                      className="text-white text-center py-2"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                        opacity: 0.8,
                      }}
                    >
                      Aucun tarif renseigné
                    </p>
                  )}
                  {tarifs.map((t, i) => (
                    <TarifRow
                      key={i}
                      tarif={t}
                      myVote={myVotes[`t-${i}`]}
                      onVote={(dir) => voteTarif(i, dir)}
                    />
                  ))}
                  <button
                    type="button"
                    className="ml-auto block px-5 py-2 text-white transition-transform active:scale-95"
                    style={{
                      background: "rgba(255,255,255,0.18)",
                      borderRadius: 9999,
                      fontFamily: "'Cascadia Code', monospace",
                      fontSize: 13,
                    }}
                  >
                    Autres
                  </button>
                </div>
              </MediaInfoCard>

              {/* Bloc : Guide de la pige / ours */}
              {baseDetails.guideUrl && (
                <MediaInfoCard
                  title="Guide de la pige / ours"
                  vote={
                    <VoteWidget
                      votes={guideVotes}
                      myVote={myVotes.guide}
                      onVote={voteGuide}
                    />
                  }
                >
                  <a
                    href={`https://${baseDetails.guideUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 mt-2 px-4 py-2.5"
                    style={{
                      background: "rgba(255,255,255,0.18)",
                      borderRadius: 9999,
                      textDecoration: "none",
                    }}
                  >
                    <LinkIcon size={16} className="text-white flex-shrink-0" />
                    <span
                      className="text-white truncate underline"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                        textDecorationColor: "rgba(255,255,255,0.55)",
                      }}
                    >
                      {baseDetails.guideUrl}
                    </span>
                  </a>
                </MediaInfoCard>
              )}

              {/* Bouton supprimer ce média du carnet */}
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Retirer la fiche « ${media.name} » et tous ses rédacteurs du carnet ?`
                    )
                  ) {
                    onDelete && onDelete();
                  }
                }}
                className="w-full mt-6 py-3 transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
                style={{
                  background: "rgba(255,255,255,0.18)",
                  color: "white",
                  borderRadius: 9999,
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <Trash size={16} />
                Retirer du carnet
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Logo en grande taille pour la fiche détail média
function BigMediaLogo({ media }) {
  const k = media.logoStyle;
  if (k === "topo") return <TopoLogo width={240} />;
  if (k === "llm") return <LeMondeLogo width={280} />; // approximation
  if (k === "of") return <OuestFranceLogo width={260} />;
  if (k === "lm") return <LeMondeLogo width={300} />;
  if (k === "fig") return <LeFigaroLogo width={300} />;
  if (k === "rtl") return <RtlLogo width={200} />;
  // Fallback custom : nom centré en grand
  return (
    <span
      className="text-white text-center"
      style={{
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800,
        fontSize: 42,
        letterSpacing: "0.04em",
        lineHeight: 1.1,
        textTransform: "uppercase",
      }}
    >
      {media.name}
    </span>
  );
}

function DetailOverlay({
  kind,
  data,
  media,
  onClose,
  isFavorite,
  onToggleFavorite,
  onDelete,
  onOpenMedia,
  onShareFiche,
}) {
  if (kind === "contact") {
    return (
      <ContactDetailView
        contact={data}
        media={media}
        onClose={onClose}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onOpenMedia={onOpenMedia}
        onShareFiche={onShareFiche}
      />
    );
  }
  return (
    <MediaDetailView media={data} onClose={onClose} onDelete={onDelete} />
  );
}

/* ────────────────────────────────────────────────────────────
 * Modal d'ajout d'un rédacteur en chef
 *  - saisie manuelle (formulaire complet, choix du média)
 *  - import depuis le répertoire téléphonique (Contact Picker API)
 *  - import CSV (header : prenom,nom,email,tel,fonction,media)
 * ──────────────────────────────────────────────────────────── */

// Parseur CSV minimaliste (gère les valeurs entre guillemets)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") {
        row.push(cur);
        cur = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cur);
        rows.push(row);
        row = [];
        cur = "";
      } else cur += ch;
    }
  }
  if (cur.length || row.length) {
    row.push(cur);
    rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).filter((r) => r.some((v) => v.trim())).map((r) => {
    const obj = {};
    headers.forEach((h, i) => (obj[h] = (r[i] || "").trim()));
    return obj;
  });
}

// Trouve l'id média qui matche un libellé arbitraire (souple sur la casse)
function matchMediaId(label, mediaList) {
  if (!label) return null;
  const lc = label.toLowerCase().replace(/\s+/g, "");
  const found = mediaList.find(
    ({ id, media }) =>
      id.toLowerCase() === lc ||
      media.name.toLowerCase().replace(/\s+/g, "") === lc
  );
  return found ? found.id : null;
}

function AddContactModal({
  mediaList,
  onClose,
  onAdd,
  onAddBulk,
  onAddMedia,
  onAddEmptyMedia,
}) {
  // mode : "menu" | "form" | "csv" | "csv-preview" | "new-media" | "library"
  const [mode, setMode] = useState("menu");
  const [libraryQuery, setLibraryQuery] = useState("");
  const [form, setForm] = useState({
    mediaId: mediaList[0]?.id || "",
    prenom: "",
    nom: "",
    email: "",
    tel: "",
    fonction: "",
    secteur: "",
    notes: "",
  });
  const [newMedia, setNewMedia] = useState({
    name: "",
    color: "#8C58FA",
    jourConference: new Set(),
    tarifs: [], // [{ label, amount, unit }]
    guideUrl: "",
    logoUrl: "", // data URL du logo uploadé (PNG, JPG, SVG)
  });
  const [logoError, setLogoError] = useState("");
  const [csvRows, setCsvRows] = useState(null);
  const [csvError, setCsvError] = useState("");

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const updateMedia = (key) => (e) =>
    setNewMedia((m) => ({ ...m, [key]: e.target.value }));

  // Construit l'objet `contact` à partir de l'état du formulaire.
  const buildContact = () => ({
    prenom: form.prenom,
    nom: form.nom.toUpperCase(),
    email: form.email,
    tel: form.tel,
    fonction: form.fonction || "Journaliste",
    details: {
      ...(form.secteur ? { secteur: form.secteur } : {}),
      ...(form.notes ? { notes: form.notes } : {}),
    },
  });

  const submitForm = (e) => {
    e.preventDefault();
    if (!form.prenom || !form.nom || !form.mediaId) return;
    onAdd(form.mediaId, buildContact());
  };

  // Ajoute un média (sans rédacteur). Seul le nom est obligatoire,
  // tous les autres champs peuvent rester vides — l'utilisateur peut
  // créer la fiche immédiatement et la compléter (ou laisser la
  // communauté la compléter) plus tard.
  const submitNewMedia = (e) => {
    e.preventDefault();
    if (!newMedia.name.trim()) return;
    // Identifiant unique dérivé du nom (slug)
    const baseId = newMedia.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    let id = baseId || `media-${Date.now()}`;
    let n = 1;
    while (mediaList.find((m) => m.id === id)) {
      id = `${baseId}-${++n}`;
    }
    // Tarifs : on filtre les lignes vides
    const cleanTarifs = newMedia.tarifs
      .filter((t) => t.amount.trim())
      .map((t) => ({
        label: t.label.trim() || "Tarif",
        amount: t.amount.trim(),
        unit: t.unit.trim(),
        votes: { up: 0, down: 0 },
      }));
    const media = {
      name: newMedia.name.trim(),
      color: newMedia.color,
      logoStyle: "custom",
      logoUrl: newMedia.logoUrl || undefined,
      details: {
        jourConference: Array.from(newMedia.jourConference),
        tarifs: cleanTarifs,
        guideUrl: newMedia.guideUrl.trim(),
        daysVotes: { up: 0, down: 0 },
        guideVotes: { up: 0, down: 0 },
      },
    };
    // Création explicite : on ferme le modal pour ramener au carnet
    if (onAddEmptyMedia) {
      onAddEmptyMedia(id, media, { closeAfter: true });
    } else {
      onAddMedia(id, media, null);
    }
  };

  // Upload d'un logo image (PNG, JPG, SVG) → converti en data URL
  // pour pouvoir l'embarquer dans l'objet media (pas de backend).
  const onLogoFile = (e) => {
    setLogoError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Choisis un fichier image (PNG, JPG ou SVG).");
      return;
    }
    if (file.size > 1024 * 1024 * 2) {
      setLogoError("Le logo est trop lourd (max 2 Mo).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewMedia((m) => ({ ...m, logoUrl: ev.target.result }));
    };
    reader.onerror = () => setLogoError("Impossible de lire le fichier.");
    reader.readAsDataURL(file);
  };
  const clearLogo = () =>
    setNewMedia((m) => ({ ...m, logoUrl: "" }));

  // Helpers pour le formulaire "Nouveau média"
  const toggleMediaDay = (day) => {
    setNewMedia((m) => {
      const next = new Set(m.jourConference);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return { ...m, jourConference: next };
    });
  };
  const addTarifLine = () => {
    setNewMedia((m) => ({
      ...m,
      tarifs: [...m.tarifs, { label: "", amount: "", unit: "" }],
    }));
  };
  const updateTarif = (i, key, value) => {
    setNewMedia((m) => ({
      ...m,
      tarifs: m.tarifs.map((t, idx) =>
        idx === i ? { ...t, [key]: value } : t
      ),
    }));
  };
  const removeTarif = (i) => {
    setNewMedia((m) => ({
      ...m,
      tarifs: m.tarifs.filter((_, idx) => idx !== i),
    }));
  };

  // — Picker répertoire téléphonique (Contact Picker API, Chromium mobile) —
  const pickFromPhonebook = async () => {
    if (!("contacts" in navigator) || !navigator.contacts.select) {
      alert(
        "Le répertoire n'est accessible que depuis Chrome Android (Contact Picker API).\nUtilise plutôt « Manuellement » ou l'import CSV."
      );
      return;
    }
    try {
      const props = ["name", "email", "tel"];
      const list = await navigator.contacts.select(props, { multiple: false });
      if (!list.length) return;
      const [c] = list;
      setForm((f) => ({
        ...f,
        prenom: (c.name?.[0] || "").split(" ")[0] || "",
        nom: (c.name?.[0] || "").split(" ").slice(1).join(" ") || "",
        email: c.email?.[0] || "",
        tel: c.tel?.[0] || "",
      }));
      setMode("form");
    } catch (err) {
      console.error(err);
    }
  };

  // — Import CSV —
  const onCsvFile = async (file) => {
    setCsvError("");
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setCsvError(
        "Seul le format .csv est supporté pour l'instant. Pour Excel, exporte la feuille en CSV (UTF-8)."
      );
      return;
    }
    try {
      const text = await file.text();
      const rows = parseCSV(text);
      if (!rows.length) {
        setCsvError("Le fichier semble vide.");
        return;
      }
      // Mappe sur les champs attendus + détecte le média
      const prepared = rows.map((r) => ({
        prenom: r.prenom || r["prénom"] || "",
        nom: (r.nom || "").toUpperCase(),
        email: r.email || r.mail || "",
        tel: r.tel || r.téléphone || r.telephone || r.phone || "",
        fonction: r.fonction || r.role || "",
        mediaLabel: r.media || r.média || r.journal || "",
        mediaId: matchMediaId(r.media || r.média || r.journal || "", mediaList),
      }));
      setCsvRows(prepared);
      setMode("csv-preview");
    } catch (err) {
      console.error(err);
      setCsvError("Impossible de lire le fichier.");
    }
  };

  const confirmCsv = () => {
    const valid = csvRows.filter((r) => r.mediaId && r.prenom && r.nom);
    if (!valid.length) return;
    onAddBulk(
      valid.map((r) => ({
        mediaId: r.mediaId,
        contact: {
          prenom: r.prenom,
          nom: r.nom,
          email: r.email,
          tel: r.tel,
          fonction: r.fonction || "Journaliste",
        },
      }))
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-end"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      {/* Backdrop semi-transparent : laisse voir la page Contacts derrière */}
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
        style={{ background: "rgba(0, 0, 0, 0.45)" }}
      />

      {/* Bottom sheet : la feuille glisse au-dessus de la page */}
      <div
        className="relative bg-white flex flex-col"
        style={{
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          maxHeight: "85vh",
          boxShadow: "0 -8px 32px rgba(0,0,0,0.25)",
        }}
      >
        {/* Petite poignée en haut de la feuille */}
        <div className="flex justify-center pt-2 pb-1">
          <span
            className="block rounded-full"
            style={{ width: 44, height: 4, background: "#D1D5DB" }}
          />
        </div>

        {/* En-tête de la feuille */}
        <div className="flex items-center justify-between px-5 pb-3">
          {mode !== "menu" ? (
            <button
              onClick={() => setMode("menu")}
              aria-label="Retour"
              className="w-9 h-9 rounded-full border-[1.5px] border-black flex items-center justify-center"
            >
              <ArrowLeft size={18} strokeWidth={2.2} />
            </button>
          ) : (
            <span className="w-9" />
          )}
          <h2 className="font-display text-[17px] font-bold text-black">
            {mode === "menu"
              ? "Nouveau contact"
              : mode === "form"
                ? "Saisie manuelle"
                : mode === "new-media"
                  ? "Nouveau média"
                  : mode === "library"
                    ? "Bibliothèque des médias"
                    : "Import CSV"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6">
        {mode === "menu" && (
          <div className="space-y-3">
            <MenuTile
              icon={<Pencil size={22} />}
              title="Manuellement"
              subtitle="Remplir les informations du rédacteur"
              onClick={() => setMode("form")}
            />
            <MenuTile
              icon={<Phone size={22} />}
              title="Depuis le répertoire"
              subtitle="Choisir un contact du téléphone"
              onClick={pickFromPhonebook}
            />
            <MenuTile
              icon={<Upload size={22} />}
              title="Importer un CSV"
              subtitle="prenom, nom, email, tel, fonction, media"
              onClick={() => setMode("csv")}
            />
            <MenuTile
              icon={<Search size={22} />}
              title="Bibliothèque des médias"
              subtitle="Chercher une fiche existante ou en créer une nouvelle"
              accent
              onClick={() => setMode("library")}
            />
          </div>
        )}

        {mode === "library" && (
          <div className="space-y-3">
            {/* Barre de recherche */}
            <div
              className="flex items-center bg-white px-3 py-2.5"
              style={{
                borderRadius: 7,
                boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
              }}
            >
              <Search size={18} className="text-black flex-shrink-0" />
              <input
                type="text"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
                placeholder="Rechercher un média…"
                className="flex-1 ml-2 outline-none bg-transparent"
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 14,
                }}
              />
              {libraryQuery && (
                <button
                  onClick={() => setLibraryQuery("")}
                  aria-label="Effacer"
                >
                  <X size={14} className="text-gray-500" />
                </button>
              )}
            </div>

            {/* Grille des médias du catalogue */}
            <div className="grid grid-cols-2 gap-2">
              {MEDIA_CATALOG.filter((m) =>
                m.name.toLowerCase().includes(libraryQuery.toLowerCase())
              ).map((m) => {
                const inCarnet = mediaList.find((ml) => ml.id === m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => !inCarnet && onAddEmptyMedia(m.id, m)}
                    disabled={!!inCarnet}
                    className="text-left transition-transform active:scale-[0.97]"
                    style={{
                      background: "white",
                      borderRadius: 7,
                      overflow: "hidden",
                      boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
                      opacity: inCarnet ? 0.55 : 1,
                    }}
                  >
                    {/* Bande couleur avec le logo */}
                    <div
                      className="flex items-center justify-center"
                      style={{
                        background: m.color,
                        height: 70,
                        padding: 8,
                      }}
                    >
                      <MediaLogo kind={m.logoStyle} name={m.name} logoUrl={m.logoUrl} />
                    </div>
                    {/* Pied : nom + état */}
                    <div className="px-3 py-2">
                      <p
                        className="font-syne font-bold text-[13px] text-black truncate"
                        style={{ lineHeight: 1.2 }}
                      >
                        {m.name}
                      </p>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{
                          color: inCarnet ? "#16a34a" : "#8C58FA",
                          fontFamily: "'Cascadia Code', monospace",
                        }}
                      >
                        {inCarnet ? "✓ dans ton carnet" : "+ ajouter"}
                      </p>
                    </div>
                  </button>
                );
              })}
              {/* Pas de résultat */}
              {MEDIA_CATALOG.filter((m) =>
                m.name.toLowerCase().includes(libraryQuery.toLowerCase())
              ).length === 0 && (
                <div
                  className="col-span-2 text-center py-6 text-gray-600"
                  style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}
                >
                  Aucun média ne correspond à ta recherche.
                </div>
              )}
            </div>

            {/* CTA : créer un nouveau média */}
            <button
              type="button"
              onClick={() => setMode("new-media")}
              className="w-full flex items-center justify-center gap-2 py-3 text-white transition-transform active:scale-[0.98]"
              style={{
                background: "#8C58FA",
                borderRadius: 7,
                boxShadow: "0 8px 32px rgba(108, 99, 255, 0.3)",
                fontFamily: "'Syne', sans-serif",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              <Plus size={18} />
              Créer un nouveau média
            </button>
          </div>
        )}

        {mode === "form" && (
          <form
            onSubmit={submitForm}
            className="bg-white rounded-[7px] p-4 space-y-3"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <FormField label="Média">
              <select
                value={form.mediaId}
                onChange={update("mediaId")}
                className="w-full bg-transparent outline-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
              >
                {mediaList.map(({ id, media }) => (
                  <option key={id} value={id}>
                    {media.name}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Prénom">
                <input
                  required
                  value={form.prenom}
                  onChange={update("prenom")}
                  className="w-full bg-transparent outline-none"
                  style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
                />
              </FormField>
              <FormField label="Nom">
                <input
                  required
                  value={form.nom}
                  onChange={update("nom")}
                  className="w-full bg-transparent outline-none uppercase"
                  style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
                />
              </FormField>
            </div>
            <FormField label="Email">
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                className="w-full bg-transparent outline-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
              />
            </FormField>
            <FormField label="Téléphone">
              <input
                type="tel"
                value={form.tel}
                onChange={update("tel")}
                className="w-full bg-transparent outline-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
              />
            </FormField>
            <FormField label="Fonction">
              <input
                value={form.fonction}
                onChange={update("fonction")}
                placeholder="Journaliste"
                className="w-full bg-transparent outline-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
              />
            </FormField>
            <FormField label="Secteur">
              <input
                value={form.secteur}
                onChange={update("secteur")}
                placeholder="Culture, Société, Sport…"
                className="w-full bg-transparent outline-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 14 }}
              />
            </FormField>
            <FormField label="Notes supplémentaires">
              <textarea
                value={form.notes}
                onChange={update("notes")}
                rows={3}
                placeholder="Préférences, sujets d'intérêt, deadlines…"
                className="w-full bg-transparent outline-none resize-none"
                style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}
              />
            </FormField>
            <button
              type="submit"
              className="w-full mt-2 bg-[#8C58FA] text-white py-3 rounded-[7px] font-syne font-bold text-[15px] transition-transform active:scale-[0.98]"
            >
              Ajouter au classeur
            </button>
          </form>
        )}

        {mode === "new-media" && (
          <form
            onSubmit={submitNewMedia}
            className="bg-white rounded-[7px] p-4 space-y-3"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <p
              className="text-[12px] text-gray-600"
              style={{ fontFamily: "'Cascadia Code', monospace" }}
            >
              Renseigne ce que tu sais — tout est optionnel sauf le nom.
              Les autres pigistes pourront compléter ou valider plus tard.
            </p>

            {/* Aperçu live de l'intercalaire */}
            <div
              className="rounded-[7px] flex items-center justify-center"
              style={{
                background: newMedia.color,
                height: 56,
                padding: "0 12px",
              }}
            >
              <MediaLogo
                kind="custom"
                name={newMedia.name || "Nouveau média"}
                logoUrl={newMedia.logoUrl}
              />
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-3">
              <FormField label="Nom du média *">
                <input
                  required
                  value={newMedia.name}
                  onChange={updateMedia("name")}
                  placeholder="Libération, Mediapart…"
                  className="w-full bg-transparent outline-none"
                  style={{
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 14,
                  }}
                />
              </FormField>
              <FormField label="Couleur">
                <input
                  type="color"
                  value={newMedia.color}
                  onChange={updateMedia("color")}
                  className="w-8 h-7 cursor-pointer bg-transparent border-0 p-0"
                  style={{ background: "transparent" }}
                />
              </FormField>
            </div>

            {/* Upload de logo (optionnel — PNG, JPG, SVG) */}
            <div>
              <span className="block text-[11px] text-gray-500 mb-1 uppercase tracking-wide">
                Logo (PNG / JPG / SVG)
              </span>
              <div className="flex items-center gap-2">
                {newMedia.logoUrl ? (
                  <>
                    <div
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: 56,
                        height: 40,
                        background: newMedia.color,
                        borderRadius: 7,
                        padding: 4,
                      }}
                    >
                      <img
                        src={newMedia.logoUrl}
                        alt="logo"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </div>
                    <label
                      className="cursor-pointer px-3 py-2 transition-transform active:scale-95"
                      style={{
                        background: "#F3F4F6",
                        borderRadius: 7,
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 12,
                      }}
                    >
                      Remplacer
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml"
                        hidden
                        onChange={onLogoFile}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={clearLogo}
                      className="px-3 py-2 transition-transform active:scale-95"
                      style={{
                        background: "#FEE2E2",
                        color: "#991B1B",
                        borderRadius: 7,
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 12,
                      }}
                    >
                      Retirer
                    </button>
                  </>
                ) : (
                  <label
                    className="flex items-center gap-2 cursor-pointer px-3 py-2 transition-transform active:scale-95"
                    style={{
                      background: "#F3F4F6",
                      borderRadius: 7,
                      fontFamily: "'Cascadia Code', monospace",
                      fontSize: 13,
                    }}
                  >
                    <Upload size={16} />
                    Choisir un logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml"
                      hidden
                      onChange={onLogoFile}
                    />
                  </label>
                )}
              </div>
              {logoError && (
                <p className="text-[12px] text-red-600 mt-1">{logoError}</p>
              )}
              <p
                className="text-[11px] text-gray-500 mt-1 italic"
                style={{ fontFamily: "'Cascadia Code', monospace" }}
              >
                Fond transparent recommandé. À défaut, le nom s'affiche en blanc.
              </p>
            </div>

            {/* Jours de conférence — multi-select */}
            <div>
              <span
                className="block text-[11px] text-gray-500 mb-1 uppercase tracking-wide"
              >
                Jours de conférence
              </span>
              <div className="flex flex-wrap gap-1.5">
                {DAYS.map((day) => {
                  const selected = newMedia.jourConference.has(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleMediaDay(day)}
                      className="px-3 py-1.5 transition-transform active:scale-95"
                      style={{
                        background: selected ? "#8C58FA" : "#F3F4F6",
                        color: selected ? "white" : "black",
                        borderRadius: 9999,
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 12,
                      }}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tarifs — liste éditable */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-gray-500 uppercase tracking-wide">
                  Tarifs
                </span>
                <button
                  type="button"
                  onClick={addTarifLine}
                  className="text-[12px] text-[#8C58FA] flex items-center gap-1"
                  style={{ fontFamily: "'Cascadia Code', monospace" }}
                >
                  <Plus size={14} /> ligne
                </button>
              </div>
              {newMedia.tarifs.length === 0 && (
                <p
                  className="text-[12px] text-gray-400 italic"
                  style={{ fontFamily: "'Cascadia Code', monospace" }}
                >
                  Aucun tarif renseigné — tu peux ajouter plus tard.
                </p>
              )}
              {newMedia.tarifs.map((t, i) => (
                <div
                  key={i}
                  className="mt-2 p-2 rounded-[7px] space-y-1.5"
                  style={{ background: "#F9FAFB" }}
                >
                  <div className="flex items-center gap-2">
                    <input
                      value={t.label}
                      onChange={(e) => updateTarif(i, "label", e.target.value)}
                      placeholder="Type (Salaire, Droits d'auteur…)"
                      className="flex-1 bg-transparent outline-none px-2 py-1"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                        borderBottom: "1px solid #E5E7EB",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeTarif(i)}
                      aria-label="Supprimer"
                      className="text-gray-400"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-[1fr_2fr] gap-2">
                    <input
                      value={t.amount}
                      onChange={(e) => updateTarif(i, "amount", e.target.value)}
                      placeholder="498 €"
                      className="bg-transparent outline-none px-2 py-1"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                        borderBottom: "1px solid #E5E7EB",
                      }}
                    />
                    <input
                      value={t.unit}
                      onChange={(e) => updateTarif(i, "unit", e.target.value)}
                      placeholder="net / 6 feuillets"
                      className="bg-transparent outline-none px-2 py-1"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                        borderBottom: "1px solid #E5E7EB",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Guide de la pige / ours */}
            <FormField label="Guide de la pige / ours (URL)">
              <input
                type="text"
                value={newMedia.guideUrl}
                onChange={updateMedia("guideUrl")}
                placeholder="ours-redaction-monjournal.fr"
                className="w-full bg-transparent outline-none"
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 13,
                }}
              />
            </FormField>

            <button
              type="submit"
              className="w-full mt-2 bg-[#8C58FA] text-white py-3 rounded-[7px] font-syne font-bold text-[15px] transition-transform active:scale-[0.98]"
            >
              Créer la fiche média
            </button>
          </form>
        )}

        {mode === "csv" && (
          <div
            className="bg-white rounded-[7px] p-4 space-y-3"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <p style={{ fontFamily: "'Cascadia Code', monospace", fontSize: 13 }}>
              Format attendu (1ère ligne = en-tête) :
            </p>
            <pre
              className="bg-gray-100 rounded p-2 text-[11px] overflow-x-auto"
              style={{ fontFamily: "'Cascadia Code', monospace" }}
            >
{`prenom,nom,email,tel,fonction,media
Camille,LE GALL,c.legall@lemonde.fr,0612345678,Pigiste,Le Monde
Théo,MARTIN,t.martin@rtl.fr,0698765432,Reporter,RTL`}
            </pre>
            <p className="text-[12px] text-gray-600">
              Colonne « media » : nom (Le Monde, RTL…) ou identifiant (lm, rtl, topo, of, fig, llm).
            </p>
            <label className="block mt-2">
              <span
                className="block w-full bg-[#8C58FA] text-white text-center py-3 rounded-[7px] font-syne font-bold text-[15px] cursor-pointer transition-transform active:scale-[0.98]"
              >
                Choisir un fichier .csv
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={(e) => onCsvFile(e.target.files?.[0])}
              />
            </label>
            {csvError && (
              <p className="text-red-600 text-[12px] mt-2">{csvError}</p>
            )}
          </div>
        )}

        {mode === "csv-preview" && csvRows && (
          <div
            className="bg-white rounded-[7px] p-4 space-y-3"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <p className="font-syne font-bold text-[15px]">
              {csvRows.length} ligne(s) détectée(s)
            </p>
            <div className="max-h-[50vh] overflow-y-auto divide-y divide-gray-200">
              {csvRows.map((r, i) => (
                <div key={i} className="py-2 flex items-start gap-2">
                  <span
                    className="text-[11px] mt-0.5 px-1.5 py-0.5 rounded"
                    style={{
                      background: r.mediaId ? "#DCFCE7" : "#FEE2E2",
                      color: r.mediaId ? "#166534" : "#991B1B",
                    }}
                  >
                    {r.mediaId || `? ${r.mediaLabel || "(vide)"}`}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Cascadia Code', monospace",
                      fontSize: 12,
                    }}
                  >
                    {r.prenom} <b>{r.nom}</b>
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[12px] text-gray-600">
              Seules les lignes au média reconnu seront ajoutées.
            </p>
            <button
              onClick={confirmCsv}
              className="w-full bg-[#8C58FA] text-white py-3 rounded-[7px] font-syne font-bold text-[15px] transition-transform active:scale-[0.98]"
            >
              Importer{" "}
              {csvRows.filter((r) => r.mediaId && r.prenom && r.nom).length}{" "}
              contact(s)
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function MenuTile({ icon, title, subtitle, onClick, accent = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-[7px] p-4 text-left transition-transform active:scale-[0.98]"
      style={{
        background: accent ? "#8C58FA" : "white",
        boxShadow: accent
          ? "0 10px 32px rgba(108, 99, 255, 0.45)"
          : "0 8px 32px rgba(108, 99, 255, 0.2)",
      }}
    >
      <span
        className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          background: accent ? "rgba(255,255,255,0.22)" : "#C5BDFB",
          color: accent ? "white" : "black",
        }}
      >
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span
          className="block font-syne font-bold text-[15px]"
          style={{ lineHeight: 1.2, color: accent ? "white" : "black" }}
        >
          {title}
        </span>
        <span
          className="block text-[12px] truncate"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            color: accent ? "rgba(255,255,255,0.85)" : "#4B5563",
          }}
        >
          {subtitle}
        </span>
      </span>
    </button>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="block text-[11px] text-gray-500 mb-1 uppercase tracking-wide">
        {label}
      </span>
      <span
        className="block px-3 py-2 rounded-[7px]"
        style={{ border: "1px solid #00000033" }}
      >
        {children}
      </span>
    </label>
  );
}

export default function Trieur({ navigate, params = {} }) {
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null); // { kind, data, media }
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [addOpen, setAddOpen] = useState(false);
  const { has: isFav, toggle: toggleFav } = useFavorites();

  // Ouverture automatique d'une fiche média depuis une autre page
  // (Dashboard → widget Fiches médias → tap sur un intercalaire).
  useEffect(() => {
    if (!params.openMedia) return;
    const g = groups.find((g) => g.id === params.openMedia);
    if (g) setOpened({ kind: "media", data: g.media });
    if (navigate) navigate("trieur", {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.openMedia]);

  // Ajouter un contact dans le groupe média indiqué
  const addContact = (mediaId, contact) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === mediaId ? { ...g, contacts: [...g.contacts, contact] } : g
      )
    );
  };

  // Ajouter plusieurs contacts en un coup (utilisé pour l'import CSV)
  const addContactsBulk = (entries /* [{ mediaId, contact }] */) => {
    setGroups((prev) =>
      prev.map((g) => {
        const additions = entries
          .filter((e) => e.mediaId === g.id)
          .map((e) => e.contact);
        return additions.length
          ? { ...g, contacts: [...g.contacts, ...additions] }
          : g;
      })
    );
  };

  // Ajouter un nouveau média + son 1er rédacteur en une seule passe
  const addMediaWithContact = (id, media, contact) => {
    setGroups((prev) => [...prev, { id, media, contacts: [contact] }]);
  };

  // Ajouter une fiche média depuis la bibliothèque (sans rédacteur)
  const addEmptyMedia = (id, media) => {
    setGroups((prev) => {
      // Si déjà présent, on ne duplique pas
      if (prev.find((g) => g.id === id)) return prev;
      return [...prev, { id, media, contacts: [] }];
    });
  };

  // Retirer un média du carnet (et tous ses rédacteurs avec lui)
  const removeMedia = (mediaId) => {
    setGroups((prev) => prev.filter((g) => g.id !== mediaId));
  };

  // Retirer un rédacteur d'un média
  const removeContact = (mediaId, contact) => {
    const key = contactKey(contact);
    setGroups((prev) =>
      prev.map((g) =>
        g.id === mediaId
          ? {
              ...g,
              contacts: g.contacts.filter((c) => contactKey(c) !== key),
            }
          : g
      )
    );
  };

  if (opened) {
    return (
      <>
      {opened.kind === "media" && (
        <Coachmark
          id="trieur-media"
          position="bottom"
          title="Fiche média — remplie par la communauté"
          text="Ces infos sont alimentées par tous les pigistes qui bossent avec ce média. Sers-toi des 👍 / 👎 à côté de chaque info pour valider ou contester : la jauge se met à jour en direct et c'est ce qui rend la fiche fiable pour tout le monde."
        />
      )}
      {opened.kind === "contact" && (
        <Coachmark
          id="trieur-redac"
          position="bottom"
          title="Fiche rédacteur — propre à toi"
          text="À la différence de la fiche média, celle-ci est individuelle : tes coordonnées, tes échanges, ton historique avec cette personne. Touche la languette colorée en haut pour revenir à la fiche collective de son média."
        />
      )}
      <DetailOverlay
        kind={opened.kind}
        data={opened.data}
        media={opened.media}
        isFavorite={opened.kind === "contact" ? isFav(opened.data) : false}
        onToggleFavorite={
          opened.kind === "contact" ? () => toggleFav(opened.data) : undefined
        }
        onDelete={() => {
          if (opened.kind === "contact") {
            removeContact(opened.media.id, opened.data);
          } else {
            // pour un média : on retrouve son id via le state vivant
            const g = groups.find((g) => g.media === opened.data) ||
                      groups.find((g) => g.media.name === opened.data.name);
            if (g) removeMedia(g.id);
          }
          setOpened(null);
        }}
        // Tap sur la languette média (dans une fiche rédacteur)
        // → bascule vers la fiche média correspondante
        onOpenMedia={
          opened.kind === "contact"
            ? () => setOpened({ kind: "media", data: opened.media })
            : undefined
        }
        // Bouton "send" sur la fiche rédacteur → bascule vers la
        // messagerie en mode partage (l'utilisateur choisit ensuite
        // le destinataire dans la liste).
        onShareFiche={(c, m) => {
          if (!navigate) return;
          const fiche = {
            prenom: c.prenom,
            nom: c.nom,
            fonction: c.fonction,
            email: c.email,
            tel: c.tel,
            type: c.details?.type,
            secteur: c.details?.secteur,
            mediaId: m.id || opened.media?.id,
            mediaName: m.name,
            mediaColor: m.color,
          };
          setOpened(null);
          navigate("messagerie", { attachFiche: fiche, shareFlow: true });
        }}
        onClose={() => setOpened(null)}
      />
      </>
    );
  }

  // Filtrage : texte + favoris uniquement
  const matchesSearch = (c, mediaName) =>
    !search ||
    `${c.prenom} ${c.nom} ${mediaName}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const filtered = groups
    .map((g) => ({
      ...g,
      contacts: g.contacts.filter(
        (c) => matchesSearch(c, g.media.name) && (!favoritesOnly || isFav(c))
      ),
    }))
    .filter((g) => {
      if (favoritesOnly) return g.contacts.length > 0;
      return (
        g.contacts.length > 0 ||
        g.media.name.toLowerCase().includes(search.toLowerCase())
      );
    });

  // Z-index : plus on est en bas, plus on est devant
  // (l'ombre du dessus tombe sur le dessous → effet feuilletage).
  let z = 1;

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Contacts" />

      <div
        className="flex-1 brev-grid relative"
        style={{
          // pt large pour laisser la place au bouton filtre flottant
          paddingTop: 70,
          // pb réduit : le scroll s'arrête désormais peu après le bas
          // du dernier média, pour que sa languette reste au-dessus
          // de la barre de recherche
          paddingBottom: 40,
        }}
      >
        {/* Bouton filtre + panneau dépliable — fixed pour rester
            absolument immobile lors du scroll (le sticky était
            soumis aux micro-mouvements du scroll container). */}
        <div
          style={{
            position: "fixed",
            top: 116,
            // Aligné avec le bord gauche du conteneur centré (#root max-w 430)
            // tout en restant à 16 px du bord viewport sur petit écran.
            left: "max(16px, calc(50% - 199px))",
            zIndex: 1000,
            width: "fit-content",
          }}
        >
          <button
            type="button"
            aria-label="Filtres"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
            className="w-12 h-12 rounded-[7px] flex items-center justify-center transition-colors"
            style={{
              background: favoritesOnly || filtersOpen ? "#8C58FA" : "#ffffff",
              color: favoritesOnly || filtersOpen ? "white" : "black",
              boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)",
            }}
          >
            <SlidersHorizontal size={20} />
            {favoritesOnly && (
              <span
                className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full"
                style={{ background: "#FFBD00", border: "2px solid #8C58FA" }}
              />
            )}
          </button>
          {filtersOpen && (
            <div
              className="absolute left-4 mt-2 bg-white rounded-[7px] p-3 w-60"
              style={{
                boxShadow: "0 14px 32px rgba(0,0,0,0.25)",
                top: "100%",
              }}
            >
              <p
                className="font-syne font-bold text-[14px] mb-2"
                style={{ color: "black" }}
              >
                Trier
              </p>
              <button
                type="button"
                onClick={() => {
                  setFavoritesOnly((v) => !v);
                  setFiltersOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[5px] hover:bg-gray-100 active:bg-gray-200"
                style={{ border: "1px solid #E5E7EB" }}
              >
                <span className="flex items-center gap-2">
                  <Star
                    size={18}
                    fill={favoritesOnly ? "#FFBD00" : "transparent"}
                    stroke={favoritesOnly ? "#FFBD00" : "#374151"}
                  />
                  <span
                    style={{
                      fontFamily: "'Cascadia Code', monospace",
                      fontSize: 13,
                      color: "black",
                    }}
                  >
                    Favoris uniquement
                  </span>
                </span>
                <span
                  className="inline-block rounded-full"
                  style={{
                    width: 30,
                    height: 18,
                    background: favoritesOnly ? "#8C58FA" : "#D1D5DB",
                    position: "relative",
                    transition: "background 200ms ease",
                  }}
                >
                  <span
                    className="absolute top-0.5 rounded-full bg-white"
                    style={{
                      width: 14,
                      height: 14,
                      left: favoritesOnly ? 14 : 2,
                      transition: "left 200ms ease",
                    }}
                  />
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Pile d'intercalaires (média = pleine largeur, contacts = retraits latéraux) */}
        <div>
          {filtered.map((g, idx) => {
            const isLast = idx === filtered.length - 1;
            return (
              <div
                key={g.id}
                style={isLast ? { position: "relative" } : undefined}
              >
                {g.contacts.map((c, ci) => (
                  <ContactSheet
                    key={ci}
                    contact={c}
                    zIndex={z++}
                    isFavorite={isFav(c)}
                    onClick={() =>
                      setOpened({ kind: "contact", data: c, media: g.media })
                    }
                  />
                ))}
                <MediaSheet
                  media={g.media}
                  zIndex={z++}
                  noBottomShadow={isLast}
                  onClick={() => setOpened({ kind: "media", data: g.media })}
                />
                {/* Extension du dernier média : positionnée en absolute
                    pour cacher le fond violet sans contribuer à la
                    hauteur du document (et donc sans permettre de
                    scroller plus bas que la languette). */}
                {isLast && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      // -8 px pour couvrir l'arrondi du bas du média
                      marginTop: -8,
                      // hauteur suffisante pour couvrir le pb du conteneur
                      // + déborder sous la search bar (qui est fixed et
                      // recouvre ce qui dépasse, c'est voulu)
                      height: 200,
                      background: g.media.color,
                      pointerEvents: "none",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Barre de recherche fixe en bas */}
        <div
          className="fixed bottom-[88px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-3 z-40 flex items-center gap-2"
        >
          <div
            className="flex-1 flex items-center bg-white rounded-[7px] px-3 py-2.5"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <Search size={18} className="text-black flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder=""
              className="flex-1 ml-2 text-sm outline-none bg-transparent font-syne"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Effacer">
                <X size={14} className="text-gray-500" />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-label="Ajouter un contact"
            onClick={() => setAddOpen(true)}
            className="w-11 h-11 bg-white rounded-[7px] flex items-center justify-center flex-shrink-0 transition-transform active:scale-95"
            style={{ boxShadow: "0 8px 32px rgba(108, 99, 255, 0.2)" }}
          >
            <Plus size={20} className="text-black" />
          </button>
        </div>
      </div>

      {/* Modal d'ajout de rédacteur */}
      {addOpen && (
        <AddContactModal
          // mediaList dérivé du state vivant : reflète les nouveaux médias
          mediaList={groups.map((g) => ({ id: g.id, media: g.media }))}
          onClose={() => setAddOpen(false)}
          onAdd={(mediaId, contact) => {
            addContact(mediaId, contact);
            setAddOpen(false);
          }}
          onAddBulk={(entries) => {
            addContactsBulk(entries);
            setAddOpen(false);
          }}
          onAddMedia={(id, media, contact) => {
            addMediaWithContact(id, media, contact);
            setAddOpen(false);
          }}
          onAddEmptyMedia={(id, media, { closeAfter = false } = {}) => {
            addEmptyMedia(id, media);
            if (closeAfter) setAddOpen(false);
          }}
        />
      )}

      <Coachmark
        id="trieur"
        position="bottom"
        title="Ton carnet de contacts"
        text="Chaque intercalaire coloré est un média. Touche-le pour ouvrir sa fiche et voir tous tes contacts qui y travaillent."
      />
    </div>
  );
}
