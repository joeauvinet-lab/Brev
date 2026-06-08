import { useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvent } from "react-leaflet";
import L from "leaflet";
import { X, Link as LinkIconLucide, Mail, Search, SlidersHorizontal } from "lucide-react";
import Header from "../components/Header";
import Coachmark from "../components/Coachmark";

/* ────────────────────────────────────────────────────────────
 * Carte interactive du monde — source OpenStreetMap
 *  • Octogones violet #8C58FA   → collectifs
 *  • Triangles  violet #B6ABFF  → pigistes recensés
 *  • Les marqueurs n'apparaissent qu'au-dessus du zoom ≥ 7
 *    pour ne pas surcharger la vue mondiale.
 * ──────────────────────────────────────────────────────────── */

const DEFAULT_CENTER = [46.6, 2.5];
const DEFAULT_ZOOM = 5;
const MARKERS_MIN_ZOOM = 7;

const OSM_TILES = {
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
};

/* ─── Données mock — à remplacer plus tard par un backend ──── */

const PIGISTES = [
  // Grand Ouest
  { id: "p1",  prenom: "Bastien",  nom: "GADET",       lat: 47.218, lng: -1.553, ville: "Nantes",
    capacites: ["photo", "video"], interets: ["urbanisme", "potamologie", "transition écologique"],
    intro: "Habitué des médias régionaux (Ouest France, Médiacités), je cherche à élargir mon réseau vers la presse nationale.\n\nToujours partant pour échanger sur des idées de sujets ou simplement pour prendre un verre !",
    portfolio: "bastien-gadet.fr", email: "b.gadet@protonmail.com" },
  { id: "p2",  prenom: "Manon",    nom: "DELORME",     lat: 48.117, lng: -1.677, ville: "Rennes",
    capacites: ["audio"], interets: ["féminisme", "société", "musique"],
    intro: "Reporter radio à Rennes, je travaille beaucoup avec les podcasts indépendants.",
    portfolio: "manon-delorme.fr", email: "manon.delorme@mailo.com" },
  { id: "p3",  prenom: "Antoine",  nom: "PRIEUR",      lat: 48.390, lng: -4.486, ville: "Brest",
    capacites: ["photo"], interets: ["mer", "pêche", "environnement"],
    intro: "Photographe documentaire à Brest, je suis les routes maritimes du Ponant.", portfolio: "", email: "antoine.prieur@gmail.com" },
  { id: "p4",  prenom: "Hadrien",  nom: "VERNIER",     lat: 48.649, lng: -2.026, ville: "Saint-Malo",
    capacites: ["video"], interets: ["tourisme", "mer", "histoire"],
    intro: "JRI breton, je couvre l'actualité du littoral nord pour plusieurs rédactions parisiennes.", portfolio: "hadrien-vernier.com", email: "h.vernier@mail.fr" },
  { id: "p5",  prenom: "Aïcha",    nom: "FERREIRA",    lat: 47.658, lng: -2.760, ville: "Vannes",
    capacites: ["photo"], interets: ["golfe du morbihan", "écologie", "ostréiculture"],
    intro: "Pigiste basée à Vannes, je travaille sur les transformations écologiques du littoral.", portfolio: "", email: "aicha.ferreira@protonmail.com" },
  { id: "p6",  prenom: "Inès",     nom: "TANGUY",      lat: 47.748, lng: -3.366, ville: "Lorient",
    capacites: ["audio"], interets: ["bretagne", "musique celtique", "mer"],
    intro: "Productrice radio à Lorient, spécialisée musiques actuelles et patrimoine breton.", portfolio: "ines-tanguy.fr", email: "ines.tanguy@gmail.com" },
  { id: "p7",  prenom: "Théo",     nom: "DESCHAMPS",   lat: 46.160, lng: -1.151, ville: "La Rochelle",
    capacites: ["photo"], interets: ["océan", "voile", "écologie"],
    intro: "Photographe maritime, je couvre les courses au large et l'évolution du trait de côte.", portfolio: "theo-deschamps.photo", email: "theo@deschamps.fr" },

  // Île-de-France
  { id: "p8",  prenom: "Camille",  nom: "DURAND",      lat: 48.857, lng: 2.352, ville: "Paris",
    capacites: ["photo"], interets: ["politique", "société", "international"],
    intro: "Pigiste basée à Paris, je couvre principalement la politique nationale et les questions sociales.", portfolio: "", email: "c.durand@mail.fr" },
  { id: "p9",  prenom: "Naïma",    nom: "OUEDRAOGO",   lat: 48.882, lng: 2.385, ville: "Paris (19e)",
    capacites: ["video", "audio"], interets: ["banlieues", "diasporas", "musique"],
    intro: "JRI dans le 19e, je travaille en immersion sur les quartiers populaires.", portfolio: "naima-ouedraogo.fr", email: "naima.o@mail.fr" },
  { id: "p10", prenom: "Pierre",   nom: "VASSEUR",     lat: 48.795, lng: 2.420, ville: "Vitry-sur-Seine",
    capacites: ["photo", "dessin"], interets: ["street art", "logement", "transports"],
    intro: "Pigiste-illustrateur, je dessine la banlieue parisienne et ses transformations.", portfolio: "p-vasseur.com", email: "p.vasseur@gmail.com" },

  // Nord
  { id: "p11", prenom: "Aurélien", nom: "CASTEL",      lat: 50.629, lng: 3.057, ville: "Lille",
    capacites: ["photo", "audio"], interets: ["politique", "sport", "industrie"],
    intro: "Pigiste lillois, je suis l'actualité politique régionale et le foot du dimanche.", portfolio: "", email: "aurelien.castel@orange.fr" },
  { id: "p12", prenom: "Vincent",  nom: "OLIVIER",     lat: 49.894, lng: 2.296, ville: "Amiens",
    capacites: ["video"], interets: ["picardie", "social", "ruralité"],
    intro: "Reporter à Amiens, je travaille sur la désindustrialisation et les invisibles.", portfolio: "vincent-olivier.fr", email: "v.olivier@mail.fr" },
  { id: "p13", prenom: "Maxime",   nom: "LAURENT",     lat: 49.183, lng: -0.371, ville: "Caen",
    capacites: ["audio"], interets: ["mémoire", "histoire", "débarquement"],
    intro: "Producteur radio normand, spécialiste des récits de mémoire collective.", portfolio: "", email: "m.laurent@mailo.com" },
  { id: "p14", prenom: "Anaïs",    nom: "PICARD",      lat: 49.443, lng: 1.099, ville: "Rouen",
    capacites: ["photo"], interets: ["industrie", "normandie", "écologie"],
    intro: "Photographe documentaire, je suis les sites Seveso et les luttes locales.", portfolio: "anais-picard.com", email: "anais.picard@protonmail.com" },

  // Grand Est
  { id: "p15", prenom: "Salomé",   nom: "VIDAL",       lat: 48.583, lng: 7.748, ville: "Strasbourg",
    capacites: ["video"], interets: ["europe", "justice", "droits humains"],
    intro: "Correspondante européenne à Strasbourg, je couvre Parlement, Conseil et Cour EDH.", portfolio: "salome-vidal.eu", email: "s.vidal@mailo.com" },
  { id: "p16", prenom: "Sarah",    nom: "BENALI",      lat: 47.750, lng: 7.336, ville: "Mulhouse",
    capacites: ["video"], interets: ["international", "frontières", "industrie"],
    intro: "Pigiste à Mulhouse, je travaille des deux côtés du Rhin.", portfolio: "", email: "sarah.benali@gmail.com" },
  { id: "p17", prenom: "Yanis",    nom: "MOREAU",      lat: 49.258, lng: 4.032, ville: "Reims",
    capacites: ["audio"], interets: ["agriculture", "champagne", "ruralité"],
    intro: "Reporter rural, je suis les mutations de la viticulture champenoise.", portfolio: "yanis-moreau.fr", email: "y.moreau@orange.fr" },
  { id: "p18", prenom: "Romane",   nom: "WEBER",       lat: 49.119, lng: 6.176, ville: "Metz",
    capacites: ["dessin", "photo"], interets: ["frontières", "europe", "patrimoine"],
    intro: "Reporter dessinatrice basée à Metz, carnets de voyage transfrontaliers.", portfolio: "romane-weber.com", email: "romane@weber.fr" },

  // Bourgogne-Franche-Comté
  { id: "p19", prenom: "Élise",    nom: "GAUTIER",     lat: 47.322, lng: 5.041, ville: "Dijon",
    capacites: ["photo"], interets: ["gastronomie", "vin", "terroir"],
    intro: "Photographe culinaire et reporter, je suis les vignerons de Bourgogne.", portfolio: "elise-gautier.photo", email: "elise.g@mailo.com" },
  { id: "p20", prenom: "Pierre",   nom: "LEMOINE",     lat: 47.238, lng: 6.024, ville: "Besançon",
    capacites: ["dessin"], interets: ["horlogerie", "artisanat", "patrimoine"],
    intro: "Dessinateur et journaliste, je raconte les métiers d'art du Doubs.", portfolio: "", email: "pierre.lemoine@protonmail.com" },

  // Auvergne-Rhône-Alpes
  { id: "p21", prenom: "Léa",      nom: "FONTAINE",    lat: 45.764, lng: 4.835, ville: "Lyon",
    capacites: ["dessin", "photo"], interets: ["culture", "BD", "féminisme"],
    intro: "Pigiste et illustratrice basée à Lyon, je propose des reportages dessinés.", portfolio: "lea-fontaine.fr", email: "lea.fontaine@gmail.com" },
  { id: "p22", prenom: "Chloé",    nom: "VINCENT",     lat: 45.188, lng: 5.724, ville: "Grenoble",
    capacites: ["video", "photo"], interets: ["montagne", "sciences", "alpinisme"],
    intro: "Photographe et JRI alpine, j'accompagne chercheurs et alpinistes en altitude.", portfolio: "chloe-vincent.com", email: "chloe.v@mail.fr" },
  { id: "p23", prenom: "Adrien",   nom: "BERTRAND",    lat: 45.439, lng: 4.387, ville: "Saint-Étienne",
    capacites: ["audio"], interets: ["sport", "foot", "ouvrier"],
    intro: "Reporter radio sport et social à Saint-Étienne, je suis l'ASSE et les ex-Manufrance.", portfolio: "", email: "adrien.bertrand@gmail.com" },
  { id: "p24", prenom: "Noémie",   nom: "ROUSSEAU",    lat: 45.778, lng: 3.087, ville: "Clermont-Ferrand",
    capacites: ["photo"], interets: ["volcans", "ruralité", "Massif central"],
    intro: "Photographe basée à Clermont, je couvre le Massif central de l'Aubrac aux Combrailles.", portfolio: "noemie-rousseau.fr", email: "n.rousseau@mailo.com" },
  { id: "p25", prenom: "Lucie",    nom: "BERGER",      lat: 45.900, lng: 6.129, ville: "Annecy",
    capacites: ["photo"], interets: ["montagne", "ski", "lac"],
    intro: "Photographe de montagne, je suis stations et trail dans le 74.", portfolio: "lucie-berger.photo", email: "lucie.berger@protonmail.com" },

  // Sud-Ouest
  { id: "p26", prenom: "Thomas",   nom: "PERRIN",      lat: 44.838, lng: -0.578, ville: "Bordeaux",
    capacites: ["audio"], interets: ["vin", "agriculture", "ruralité"],
    intro: "Reporter radio à Bordeaux, je travaille pour France Bleu et plusieurs podcasts indépendants.", portfolio: "", email: "tperrin@orange.fr" },
  { id: "p27", prenom: "Hugo",     nom: "ROCHE",       lat: 43.604, lng: 1.444, ville: "Toulouse",
    capacites: ["photo"], interets: ["aéronautique", "sciences", "écologie"],
    intro: "Photographe scientifique à Toulouse, je suis Airbus, le CNES et la recherche climatique.", portfolio: "hugo-roche.com", email: "hugo.roche@mail.fr" },
  { id: "p28", prenom: "Mathilde", nom: "JOUVET",      lat: 43.295, lng: -0.370, ville: "Pau",
    capacites: ["photo"], interets: ["pyrénées", "rugby", "ours"],
    intro: "Pigiste palois, j'alterne sujets sport (rugby, pelote) et écologie pyrénéenne.", portfolio: "", email: "mathilde.jouvet@gmail.com" },
  { id: "p29", prenom: "Romain",   nom: "LEFEBVRE",    lat: 43.493, lng: -1.474, ville: "Bayonne",
    capacites: ["photo", "video"], interets: ["pays basque", "surf", "culture"],
    intro: "Vidéaste à Bayonne, je raconte les deux côtés de la Bidassoa.", portfolio: "romain-lefebvre.fr", email: "r.lefebvre@mailo.com" },
  { id: "p30", prenom: "Lina",     nom: "CHEVALIER",   lat: 46.580, lng: 0.340, ville: "Poitiers",
    capacites: ["dessin"], interets: ["éducation", "ruralité", "jeunesse"],
    intro: "Pigiste-dessinatrice en Poitou, je raconte l'école rurale et les ados.", portfolio: "lina-chevalier.fr", email: "lina.c@mail.fr" },
  { id: "p31", prenom: "Karim",    nom: "BOUCHET",     lat: 45.833, lng: 1.262, ville: "Limoges",
    capacites: ["video"], interets: ["porcelaine", "patrimoine", "artisans"],
    intro: "JRI limougeaud, je documente la fin (ou le renouveau) des manufactures.", portfolio: "", email: "k.bouchet@protonmail.com" },

  // Occitanie & PACA
  { id: "p32", prenom: "Marwan",   nom: "EL HADJI",    lat: 43.296, lng: 5.369, ville: "Marseille",
    capacites: ["video", "audio"], interets: ["méditerranée", "migrations", "musique"],
    intro: "Vidéaste/JRI à Marseille, reportages au long cours sur le bassin méditerranéen.", portfolio: "marwanelhadji.com", email: "marwan@mailo.com" },
  { id: "p33", prenom: "Inès",     nom: "MARCHAND",    lat: 43.611, lng: 3.876, ville: "Montpellier",
    capacites: ["dessin"], interets: ["culture", "littérature", "théâtre"],
    intro: "Pigiste culture à Montpellier, festivals d'été et scène indépendante.", portfolio: "ines-marchand.com", email: "ines.marchand@gmail.com" },
  { id: "p34", prenom: "Julien",   nom: "BOULANGER",   lat: 43.700, lng: 7.265, ville: "Nice",
    capacites: ["video"], interets: ["tourisme", "climat", "méditerranée"],
    intro: "Reporter sur la Côte d'Azur, je suis montée des eaux et tourisme de masse.", portfolio: "julien-boulanger.fr", email: "j.boulanger@mail.fr" },
  { id: "p35", prenom: "Gaspard",  nom: "ROCHEFORT",   lat: 43.949, lng: 4.806, ville: "Avignon",
    capacites: ["photo"], interets: ["culture", "théâtre", "festival"],
    intro: "Photographe de spectacle vivant, je suis le Festival d'Avignon depuis 10 ans.", portfolio: "g-rochefort.com", email: "gaspard@rochefort.fr" },
  { id: "p36", prenom: "Élodie",   nom: "CARON",       lat: 43.529, lng: 5.448, ville: "Aix-en-Provence",
    capacites: ["video"], interets: ["patrimoine", "urbanisme", "université"],
    intro: "JRI à Aix, je couvre les sciences sociales et les transformations du territoire.", portfolio: "", email: "elodie.caron@mailo.com" },
  { id: "p37", prenom: "Fatou",    nom: "DIALLO",      lat: 42.698, lng: 2.895, ville: "Perpignan",
    capacites: ["audio"], interets: ["méditerranée", "catalan", "frontière"],
    intro: "Reporter radio à Perpignan, je travaille des deux côtés de la frontière catalane.", portfolio: "fatou-diallo.fr", email: "fatou.d@protonmail.com" },
];

const COLLECTIFS = [
  { id: "c1",  nom: "We Report",   lat: 47.475, lng: -0.553, ville: "Angers",
    description: "Collectif de journalistes investigateurs Grand-Ouest." },
  { id: "c2",  nom: "Disclose",    lat: 48.873, lng: 2.347,  ville: "Paris",
    description: "Média d'investigation à but non lucratif." },
  { id: "c3",  nom: "La Brique",   lat: 50.629, lng: 3.057,  ville: "Lille",
    description: "Journal critique de la métropole lilloise." },
  { id: "c4",  nom: "Marsactu",    lat: 43.296, lng: 5.374,  ville: "Marseille",
    description: "Quotidien en ligne d'information locale." },
  { id: "c5",  nom: "Médiacités",  lat: 45.760, lng: 4.840,  ville: "Lyon",
    description: "Investigation locale dans les métropoles françaises." },
  { id: "c6",  nom: "Splann !",    lat: 48.385, lng: -4.495, ville: "Brest",
    description: "Investigation indépendante en Bretagne." },
  { id: "c7",  nom: "Le Poulpe",   lat: 49.450, lng: 1.092,  ville: "Rouen",
    description: "Média en ligne d'investigation normande." },
  { id: "c8",  nom: "Far Ouest",   lat: 44.842, lng: -0.582, ville: "Bordeaux",
    description: "Reportage long format en Nouvelle-Aquitaine." },
  { id: "c9",  nom: "Le Postillon",lat: 45.195, lng: 5.730,  ville: "Grenoble",
    description: "Journal critique de Grenoble et de sa cuvette." },
  { id: "c10", nom: "Le Ravi",     lat: 43.310, lng: 5.395,  ville: "Marseille",
    description: "Mensuel satirique régional PACA." },
  { id: "c11", nom: "Tënk",        lat: 44.534, lng: 4.747,  ville: "Lussas",
    description: "Plateforme documentaire et collectif de réalisateurs." },
  { id: "c12", nom: "L'Empaillé",  lat: 44.355, lng: 2.572,  ville: "Rodez",
    description: "Trimestriel de l'Aveyron et du Massif central." },
];

/* ─── Icônes SVG personnalisées via L.divIcon ──────────────── */

function makeOctagonIcon(color) {
  return L.divIcon({
    className: "",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    html: `<svg width="26" height="26" viewBox="0 0 26 26" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,1 18,1 25,8 25,18 18,25 8,25 1,18 1,8"
        fill="${color}" stroke="white" stroke-width="2" />
    </svg>`,
  });
}

function makeTriangleIcon(color) {
  return L.divIcon({
    className: "",
    iconSize: [26, 24],
    iconAnchor: [13, 20],
    html: `<svg width="26" height="24" viewBox="0 0 26 24" xmlns="http://www.w3.org/2000/svg">
      <polygon points="13,2 24,22 2,22"
        fill="${color}" stroke="white" stroke-width="2" stroke-linejoin="round" />
    </svg>`,
  });
}

const OCTAGON_COLLECTIF = makeOctagonIcon("#8C58FA");
const TRIANGLE_PIGISTE = makeTriangleIcon("#B6ABFF");

/* ─── Layer conditionnel selon le zoom ─────────────────────── */

function ZoomedMarkers({
  filter,
  pigistes,
  collectifs,
  onPigisteClick,
  onCollectifClick,
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvent("zoomend", () => setZoom(map.getZoom()));

  if (zoom < MARKERS_MIN_ZOOM) return null;

  return (
    <>
      {filter !== "collectifs" &&
        pigistes.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={TRIANGLE_PIGISTE}
            eventHandlers={{ click: () => onPigisteClick(p) }}
          />
        ))}
      {filter !== "pigistes" &&
        collectifs.map((c) => (
          <Marker
            key={c.id}
            position={[c.lat, c.lng]}
            icon={OCTAGON_COLLECTIF}
            eventHandlers={{ click: () => onCollectifClick(c) }}
          />
        ))}
    </>
  );
}

/* ─── Bottom sheet de détail pigiste ───────────────────────── */

const CAP_ICONS = {
  photo: { bg: "#EF4444", svg: <CameraIcon /> },
  video: { bg: "#FACC15", svg: <ClapperIcon /> },
  audio: { bg: "#22C55E", svg: <MicIcon /> },
  dessin: { bg: "#3B82F6", svg: <PencilIcon /> },
};

function PigisteDetailSheet({ pigiste, onClose, onContact }) {
  if (!pigiste) return null;
  return (
    <div
      className="fixed inset-0 z-[1100] flex flex-col justify-end"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.35)" }}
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
        <div className="flex items-center justify-between px-5 pb-2">
          <span className="w-9" />
          <span
            className="text-[12px]"
            style={{ fontFamily: "'Cascadia Code', monospace", color: "#9CA3AF" }}
          >
            {pigiste.ville}
          </span>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 pt-2 pb-8 text-center">
          {/* Prénom NOM */}
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 28,
              fontWeight: 500,
              color: "#8C58FA",
              lineHeight: 1,
            }}
          >
            {pigiste.prenom}
          </p>
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 48,
              fontWeight: 800,
              color: "#8C58FA",
              lineHeight: 1,
              marginTop: 4,
              letterSpacing: "-0.01em",
            }}
          >
            {pigiste.nom}
          </p>

          {/* Capacités extra-journalistiques */}
          {pigiste.capacites?.length > 0 && (
            <div className="flex justify-center gap-3 mt-5">
              {pigiste.capacites.map((c) => {
                const cap = CAP_ICONS[c] || { bg: "#9CA3AF", svg: null };
                return (
                  <span
                    key={c}
                    className="flex items-center justify-center"
                    style={{
                      width: 64,
                      height: 64,
                      background: cap.bg,
                      borderRadius: 14,
                    }}
                    aria-label={c}
                  >
                    {cap.svg}
                  </span>
                );
              })}
            </div>
          )}

          {/* Centres d'intérêt — pills violet clair */}
          {pigiste.interets?.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mt-5">
              {pigiste.interets.map((i) => (
                <span
                  key={i}
                  style={{
                    background: "#C5BDFB",
                    borderRadius: 9999,
                    padding: "8px 18px",
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 14,
                    color: "black",
                  }}
                >
                  {i}
                </span>
              ))}
            </div>
          )}

          {/* Texte d'intro */}
          {pigiste.intro && (
            <p
              className="mt-6"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 13,
                lineHeight: 1.55,
                color: "#1f2937",
                whiteSpace: "pre-wrap",
              }}
            >
              {pigiste.intro}
            </p>
          )}

          {/* Portfolio + Contacter */}
          <div className="flex flex-col items-center gap-3 mt-7">
            {pigiste.portfolio && (
              <a
                href={`https://${pigiste.portfolio}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 transition-transform active:scale-95"
                style={{
                  background: "#C5BDFB",
                  borderRadius: 9999,
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 14,
                  color: "black",
                  textDecoration: "none",
                }}
              >
                <LinkIconLucide size={16} />
                Articles
              </a>
            )}
            <button
              type="button"
              onClick={() => onContact && onContact(pigiste)}
              className="flex items-center gap-2 px-8 py-3 transition-transform active:scale-95"
              style={{
                background: "#8C58FA",
                borderRadius: 9999,
                fontFamily: "'Syne', sans-serif",
                fontSize: 16,
                fontWeight: 800,
                color: "white",
                border: 0,
                cursor: "pointer",
                letterSpacing: "0.05em",
              }}
            >
              <Mail size={16} /> CONTACTER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CollectifDetailSheet({ collectif, onClose }) {
  if (!collectif) return null;
  return (
    <div
      className="fixed inset-0 z-[1100] flex flex-col justify-end"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.35)" }}
      />
      <div
        className="relative bg-white flex flex-col"
        style={{
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          maxHeight: "70vh",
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
          <span
            className="text-[12px]"
            style={{ fontFamily: "'Cascadia Code', monospace", color: "#9CA3AF" }}
          >
            {collectif.ville}
          </span>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>
        <div className="px-6 pt-2 pb-8 text-center">
          {/* Pastille octogone */}
          <div className="flex justify-center mb-3">
            <svg width="48" height="48" viewBox="0 0 26 26">
              <polygon
                points="8,1 18,1 25,8 25,18 18,25 8,25 1,18 1,8"
                fill="#8C58FA"
                stroke="white"
                strokeWidth="2"
              />
            </svg>
          </div>
          <p
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 32,
              fontWeight: 800,
              color: "#8C58FA",
              lineHeight: 1.1,
            }}
          >
            {collectif.nom}
          </p>
          <p
            className="mt-4"
            style={{
              fontFamily: "'Cascadia Code', monospace",
              fontSize: 14,
              color: "#1f2937",
              lineHeight: 1.5,
            }}
          >
            {collectif.description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Icônes capacités (inline SVG) ────────────────────────── */
function CameraIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="black">
      <path d="M9 3l-2 2H4a2 2 0 00-2 2v11a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2h-3l-2-2H9zm3 13a4 4 0 110-8 4 4 0 010 8z" />
    </svg>
  );
}
function ClapperIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="black">
      <path d="M3 7h18v13a1 1 0 01-1 1H4a1 1 0 01-1-1V7zm0-2l2.5-3h3l-2.5 3H3zm5 0l2.5-3h3l-2.5 3H8zm5 0l2.5-3h3l-2.5 3h-3zm5 0l2.5-3H21v3h-3zM7 11l5 3-5 3v-6zm9 6l-3-2 3-2v4z" />
    </svg>
  );
}
function MicIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="black">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6" stroke="black" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function PencilIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="black">
      <path d="M14.06 5.19l4.75 4.75-9.59 9.59-4.75-4.75 9.59-9.59zm5.66 3.84a1.5 1.5 0 000-2.12l-2.63-2.63a1.5 1.5 0 00-2.12 0l-1.41 1.41 4.75 4.75 1.41-1.41z" />
    </svg>
  );
}

/* ─── Composant principal ──────────────────────────────────── */

// Toutes les capacités possibles (utilisé pour générer les chips)
const ALL_CAPACITES = ["photo", "video", "audio", "dessin"];

// Liste de tous les centres d'intérêt présents dans les données,
// classés par fréquence (les plus communs en premier)
function getAllInterets() {
  const count = new Map();
  for (const p of PIGISTES) {
    for (const i of p.interets || []) {
      count.set(i, (count.get(i) || 0) + 1);
    }
  }
  return Array.from(count.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
}

/* ─── Suggestions sémantiques pour la recherche d'intérêts ─
 * Liste de paires de termes proches. Quand le pigiste tape un
 * mot, on suggère aussi les thèmes liés par cette table — même
 * si le mot exact ne fait pas partie du référentiel.
 * (par ex. taper "poisson" → suggère "mer", "pêche", "ostréiculture")
 */
const RELATED_PAIRS = [
  // Mer & océan
  ["poisson", "mer"], ["poisson", "pêche"], ["poisson", "ostréiculture"],
  ["requin", "mer"], ["requin", "pêche"],
  ["bateau", "voile"], ["bateau", "mer"], ["voile", "océan"],
  ["océan", "mer"], ["océan", "voile"], ["océan", "écologie"],
  ["littoral", "mer"], ["littoral", "écologie"],
  ["plage", "tourisme"], ["plage", "littoral"],
  // Agriculture & ruralité
  ["agriculture", "ruralité"], ["agriculture", "vin"], ["agriculture", "terroir"],
  ["vigne", "vin"], ["vigne", "champagne"], ["vigne", "agriculture"],
  ["paysan", "ruralité"], ["paysan", "agriculture"],
  ["ferme", "agriculture"], ["ferme", "ruralité"],
  ["champ", "agriculture"], ["champ", "ruralité"],
  // Culture
  ["art", "culture"], ["art", "théâtre"], ["art", "BD"],
  ["spectacle", "théâtre"], ["spectacle", "festival"], ["spectacle", "musique"],
  ["livre", "littérature"], ["livre", "BD"],
  ["cinéma", "culture"], ["cinéma", "festival"],
  ["concert", "musique"], ["concert", "festival"],
  ["musée", "patrimoine"], ["musée", "culture"],
  // Société & politique
  ["élections", "politique"], ["vote", "politique"],
  ["femmes", "féminisme"], ["femme", "féminisme"],
  ["lgbt", "société"], ["genre", "féminisme"], ["genre", "société"],
  ["banlieue", "société"], ["quartier", "société"], ["ghetto", "société"],
  ["immigration", "migrations"], ["réfugié", "migrations"], ["frontière", "frontières"],
  // Écologie
  ["climat", "écologie"], ["climat", "transition écologique"],
  ["nature", "écologie"], ["nature", "environnement"], ["nature", "biodiversité"],
  ["pollution", "écologie"], ["pollution", "environnement"],
  ["forêt", "écologie"], ["forêt", "environnement"],
  ["biodiversité", "écologie"], ["biodiversité", "environnement"],
  // Économie & travail
  ["usine", "industrie"], ["usine", "ouvrier"],
  ["entreprise", "industrie"], ["chômage", "société"], ["travail", "société"],
  // Sport
  ["foot", "sport"], ["football", "sport"], ["rugby", "rugby"],
  ["jeu", "sport"], ["match", "sport"], ["athlète", "sport"],
  // Ville
  ["ville", "urbanisme"], ["ville", "patrimoine"],
  ["urbain", "urbanisme"], ["banlieue", "urbanisme"],
  ["transport", "urbanisme"], ["mobilité", "urbanisme"],
  // Montagne / nature
  ["alpinisme", "montagne"], ["ski", "montagne"],
  ["randonnée", "montagne"], ["volcan", "volcans"],
  // Science
  ["recherche", "sciences"], ["labo", "sciences"],
  ["espace", "sciences"], ["aéronautique", "aéronautique"], ["avion", "aéronautique"],
  // Musique régionale
  ["celtique", "musique celtique"], ["celte", "musique celtique"],
  ["bretagne", "bretagne"], ["catalan", "catalan"], ["basque", "pays basque"],
];

// Map mot → set de termes liés (relation symétrique)
const RELATED_MAP = (() => {
  const m = new Map();
  for (const [a, b] of RELATED_PAIRS) {
    if (!m.has(a)) m.set(a, new Set());
    if (!m.has(b)) m.set(b, new Set());
    m.get(a).add(b);
    m.get(b).add(a);
  }
  return m;
})();

// Distance de Levenshtein basique (pour matcher des typos genre
// "ecologie" → "écologie")
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(
        cur[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

// Normalisation accents-insensible
const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Renvoie les thèmes suggérés à partir d'une requête, triés par pertinence
function suggestThemes(query, allThemes, alreadySelected) {
  const q = norm(query.trim());
  if (!q) {
    return allThemes
      .filter((t) => !alreadySelected.has(t))
      .slice(0, 12);
  }
  const scores = new Map();
  // 1. Match exact / sous-chaîne
  for (const t of allThemes) {
    if (alreadySelected.has(t)) continue;
    const tn = norm(t);
    if (tn === q) scores.set(t, 100);
    else if (tn.startsWith(q)) scores.set(t, 80);
    else if (tn.includes(q)) scores.set(t, 60);
  }
  // 2. Match approximatif (faute de frappe, accent)
  for (const t of allThemes) {
    if (alreadySelected.has(t) || scores.has(t)) continue;
    const tn = norm(t);
    const d = levenshtein(q, tn);
    if (d <= 2 && d <= tn.length / 2) scores.set(t, 40 - d * 5);
  }
  // 3. Termes sémantiquement liés (via RELATED_MAP)
  const visited = new Set([q]);
  const queue = [q];
  while (queue.length) {
    const w = queue.shift();
    const rel = RELATED_MAP.get(w);
    if (!rel) continue;
    for (const r of rel) {
      if (visited.has(r)) continue;
      visited.add(r);
      for (const t of allThemes) {
        if (alreadySelected.has(t) || scores.has(t)) continue;
        const tn = norm(t);
        if (tn === norm(r) || tn.includes(norm(r))) scores.set(t, 25);
      }
    }
  }
  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t)
    .slice(0, 12);
}

function suggestCapacites(query, allCaps, alreadySelected) {
  const q = norm(query.trim());
  const filt = allCaps.filter((c) => !alreadySelected.has(c));
  if (!q) return filt;
  return filt.filter((c) => norm(c).includes(q));
}

export default function Carte({ navigate }) {
  const [activeFilter, setActiveFilter] = useState("both"); // both | pigistes | collectifs
  const [openedPigiste, setOpenedPigiste] = useState(null);
  const [openedCollectif, setOpenedCollectif] = useState(null);

  // Référence à l'instance Leaflet de la carte, pour pouvoir y voler
  // depuis l'extérieur du MapContainer (suggestions de recherche).
  const mapRef = useRef(null);

  // ─── Filtres de recherche ───────────────────────────────
  const [query, setQuery] = useState(""); // texte (ville ou nom)
  const [searchFocused, setSearchFocused] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCapacites, setSelectedCapacites] = useState(new Set());
  const [selectedInterets, setSelectedInterets] = useState(new Set());

  // Index des lieux recherchables : villes (dédoublées), pigistes,
  // collectifs. Chaque entrée porte ses coordonnées GPS pour le flyTo.
  const allLocations = useMemo(() => {
    const list = [];
    const cities = new Map();
    for (const p of PIGISTES) {
      if (!cities.has(p.ville)) {
        cities.set(p.ville, true);
        list.push({
          kind: "city",
          label: p.ville,
          sub: "ville",
          lat: p.lat,
          lng: p.lng,
        });
      }
    }
    for (const c of COLLECTIFS) {
      if (!cities.has(c.ville)) {
        cities.set(c.ville, true);
        list.push({
          kind: "city",
          label: c.ville,
          sub: "ville",
          lat: c.lat,
          lng: c.lng,
        });
      }
    }
    for (const p of PIGISTES) {
      list.push({
        kind: "pigiste",
        label: `${p.prenom} ${p.nom}`,
        sub: p.ville,
        lat: p.lat,
        lng: p.lng,
        payload: p,
      });
    }
    for (const c of COLLECTIFS) {
      list.push({
        kind: "collectif",
        label: c.nom,
        sub: c.ville,
        lat: c.lat,
        lng: c.lng,
        payload: c,
      });
    }
    return list;
  }, []);

  // Suggestions live à partir de 4 caractères. Triées par type :
  // villes en premier (résultat principal), puis profils.
  const searchSuggestions = useMemo(() => {
    const q = norm(query.trim());
    if (q.length < 4) return [];
    const matches = allLocations.filter((loc) => {
      const hay = norm(`${loc.label} ${loc.sub}`);
      return hay.includes(q);
    });
    // Priorité : ville > pigiste > collectif
    const order = { city: 0, pigiste: 1, collectif: 2 };
    matches.sort(
      (a, b) =>
        order[a.kind] - order[b.kind] ||
        a.label.length - b.label.length
    );
    return matches.slice(0, 8);
  }, [query, allLocations]);

  // Vole vers une localisation choisie dans les suggestions
  const goToLocation = (loc) => {
    if (mapRef.current) {
      const targetZoom = loc.kind === "city" ? 11 : 13;
      mapRef.current.flyTo([loc.lat, loc.lng], targetZoom, {
        duration: 1.2,
      });
    }
    setQuery("");
    setSearchFocused(false);
    // Pour les profils, on ouvre la fiche après l'animation
    if (loc.kind === "pigiste") {
      setTimeout(() => setOpenedPigiste(loc.payload), 1100);
    } else if (loc.kind === "collectif") {
      setTimeout(() => setOpenedCollectif(loc.payload), 1100);
    }
  };

  const allInterets = useMemo(() => getAllInterets(), []);

  // Application des filtres : on cumule localisation + capacités + intérêts.
  // - capacités : tous les chips actifs doivent être dans pigiste.capacites
  // - intérêts : au moins un chip actif doit matcher pigiste.interets
  // - texte : match ville OU prénom OU nom (case insensitive)
  const filteredPigistes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PIGISTES.filter((p) => {
      if (q) {
        const hay = `${p.ville} ${p.prenom} ${p.nom}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCapacites.size > 0) {
        for (const cap of selectedCapacites) {
          if (!p.capacites?.includes(cap)) return false;
        }
      }
      if (selectedInterets.size > 0) {
        const has = (p.interets || []).some((i) => selectedInterets.has(i));
        if (!has) return false;
      }
      return true;
    });
  }, [query, selectedCapacites, selectedInterets]);

  // Les collectifs n'ont pas de capacités/intérêts : on les filtre uniquement
  // par texte (et seulement si du texte est saisi).
  const filteredCollectifs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLLECTIFS.filter((c) => {
      if (q) {
        const hay = `${c.ville} ${c.nom}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      // Si des filtres capacités/intérêts sont actifs, on cache les
      // collectifs car ils n'ont pas ces propriétés.
      if (selectedCapacites.size > 0 || selectedInterets.size > 0) return false;
      return true;
    });
  }, [query, selectedCapacites, selectedInterets]);

  const activeFiltersCount = selectedCapacites.size + selectedInterets.size;

  const toggleCapacite = (c) =>
    setSelectedCapacites((prev) => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      return next;
    });
  const toggleInteret = (i) =>
    setSelectedInterets((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  const resetAllFilters = () => {
    setQuery("");
    setSelectedCapacites(new Set());
    setSelectedInterets(new Set());
  };

  // « CONTACTER » sur la fiche pigiste → on bascule sur la messagerie
  // en demandant l'ouverture (ou la création) d'une conversation avec
  // ce pigiste précis.
  const handleContact = (pigiste) => {
    setOpenedPigiste(null);
    if (navigate) {
      navigate("messagerie", {
        openContact: {
          id: `pigiste-${pigiste.id}`,
          name: `${pigiste.prenom} ${pigiste.nom}`,
        },
      });
    }
  };

  return (
    <div className="flex flex-col" style={{ height: "100svh" }}>
      <Header title="Carte" />

      {/* Carte */}
      <div className="flex-1 relative overflow-hidden" style={{ minHeight: 0 }}>
        <MapContainer
          ref={mapRef}
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          minZoom={2}
          maxZoom={18}
          scrollWheelZoom
          worldCopyJump
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "#a8c5e7",
            // crée un stacking context pour contenir les z-indexes
            // internes de Leaflet (200-800) qui sinon recouvrent
            // la bottom nav (z-50) et la barre de filtres (z-30).
            zIndex: 0,
          }}
        >
          <TileLayer
            url={OSM_TILES.url}
            attribution={OSM_TILES.attribution}
            subdomains={["a", "b", "c"]}
          />
          <ZoomedMarkers
            filter={activeFilter === "both" ? "both" : activeFilter}
            pigistes={filteredPigistes}
            collectifs={filteredCollectifs}
            onPigisteClick={setOpenedPigiste}
            onCollectifClick={setOpenedCollectif}
          />
        </MapContainer>

        {/* ─── Barre de recherche flottante au-dessus de la carte ─ */}
        <div
          className="absolute left-3 right-3 z-30"
          style={{ top: 12 }}
        >
          <div className="flex items-center gap-2">
            <div
              className="flex-1 flex items-center bg-white px-3 py-2.5"
              style={{
                borderRadius: 7,
                boxShadow: "0 8px 24px rgba(108, 99, 255, 0.32)",
              }}
            >
              <Search size={18} className="text-black flex-shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                placeholder="Ville, nom…"
                className="flex-1 ml-2 outline-none bg-transparent"
                style={{
                  fontFamily: "'Cascadia Code', monospace",
                  fontSize: 13,
                }}
              />
              {query && (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery("");
                  }}
                  aria-label="Effacer"
                >
                  <X size={14} className="text-gray-500" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-label="Filtres"
              className="relative w-11 h-11 flex items-center justify-center transition-transform active:scale-95"
              style={{
                background: activeFiltersCount > 0 ? "#8C58FA" : "white",
                borderRadius: 7,
                boxShadow: "0 8px 24px rgba(108, 99, 255, 0.32)",
                color: activeFiltersCount > 0 ? "white" : "black",
              }}
            >
              <SlidersHorizontal size={18} />
              {activeFiltersCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 flex items-center justify-center text-white"
                  style={{
                    background: "#FFBD00",
                    color: "black",
                    borderRadius: 9999,
                    width: 18,
                    height: 18,
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 11,
                    fontWeight: 700,
                    border: "2px solid white",
                  }}
                >
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {/* ─── Dropdown de suggestions (visible à partir de 4 lettres) ─ */}
          {query.trim().length >= 4 && (
            <div
              className="mt-2 bg-white overflow-hidden"
              style={{
                borderRadius: 7,
                boxShadow: "0 12px 32px rgba(108, 99, 255, 0.32)",
                marginRight: 52, // s'arrête avant le bouton filtres
                maxHeight: 320,
                overflowY: "auto",
              }}
            >
              {searchSuggestions.length === 0 && (
                <div
                  className="px-3 py-3 text-center text-gray-500"
                  style={{
                    fontFamily: "'Cascadia Code', monospace",
                    fontSize: 12,
                  }}
                >
                  Aucun résultat
                </div>
              )}
              {searchSuggestions.map((loc, i) => (
                <button
                  key={`${loc.kind}-${loc.label}-${i}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    goToLocation(loc);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-gray-50 active:bg-gray-100 border-b border-gray-100 last:border-b-0"
                >
                  <SuggestionIcon kind={loc.kind} />
                  <span className="flex-1 min-w-0">
                    <span
                      className="block text-black truncate"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 13,
                      }}
                    >
                      {highlightMatch(loc.label, query)}
                    </span>
                    <span
                      className="block text-gray-500 truncate"
                      style={{
                        fontFamily: "'Cascadia Code', monospace",
                        fontSize: 11,
                      }}
                    >
                      {loc.kind === "city"
                        ? "ville"
                        : loc.kind === "pigiste"
                          ? `pigiste · ${loc.sub}`
                          : `collectif · ${loc.sub}`}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filtres en bas — bottom: 75 px pour ne pas couvrir la bottom nav */}
        <div
          className="absolute left-0 right-0 z-30 bg-[#8C58FA]"
          style={{ bottom: 75 }}
        >
          <div className="flex gap-2 px-3 py-3">
            <FilterChip
              active={activeFilter === "pigistes" || activeFilter === "both"}
              onClick={() =>
                setActiveFilter(activeFilter === "pigistes" ? "both" : "pigistes")
              }
            >
              Pigistes
            </FilterChip>
            <FilterChip
              active={
                activeFilter === "collectifs" || activeFilter === "both"
              }
              onClick={() =>
                setActiveFilter(
                  activeFilter === "collectifs" ? "both" : "collectifs"
                )
              }
            >
              Collectifs
            </FilterChip>
            <button
              type="button"
              className="ml-auto bg-white text-[#8C58FA] rounded-xl px-4 py-2 text-xs font-bold transition-transform active:scale-95"
              style={{ fontFamily: "'Cascadia Code', monospace" }}
            >
              + Me recenser
            </button>
          </div>
          {/* Indication de zoom si les marqueurs ne sont pas visibles */}
          <ZoomHint />
        </div>
      </div>

      <PigisteDetailSheet
        pigiste={openedPigiste}
        onClose={() => setOpenedPigiste(null)}
        onContact={handleContact}
      />
      <CollectifDetailSheet
        collectif={openedCollectif}
        onClose={() => setOpenedCollectif(null)}
      />

      {filtersOpen && (
        <FiltersSheet
          capacites={ALL_CAPACITES}
          interets={allInterets}
          selectedCapacites={selectedCapacites}
          selectedInterets={selectedInterets}
          onToggleCapacite={toggleCapacite}
          onToggleInteret={toggleInteret}
          onReset={resetAllFilters}
          onClose={() => setFiltersOpen(false)}
          resultCount={filteredPigistes.length}
        />
      )}

      <Coachmark
        id="carte"
        position="top"
        title="Trouve des pigistes et des collectifs"
        text="Tape une ville, un thème ou une compétence dans la barre de recherche — la carte t'emmène directement au bon endroit. Touche un marqueur pour ouvrir la fiche."
      />
    </div>
  );
}

/* ─── Bottom sheet de filtres avancés (typeahead) ───────── */
function FiltersSheet({
  capacites,
  interets,
  selectedCapacites,
  selectedInterets,
  onToggleCapacite,
  onToggleInteret,
  onReset,
  onClose,
  resultCount,
}) {
  return (
    <div
      className="fixed inset-0 z-[1100] flex flex-col justify-end"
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
          maxHeight: "85vh",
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
          <button
            onClick={onReset}
            className="text-[12px] text-gray-500"
            style={{ fontFamily: "'Cascadia Code', monospace" }}
          >
            Tout effacer
          </button>
          <h2 className="font-display text-[17px] font-bold text-black">
            Filtres
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-2">
          {/* ─── Capacités ─── */}
          <SearchableFilterSection
            label="Capacités extra-journalistiques"
            hint="Tous les chips actifs doivent être chez le pigiste."
            placeholder="photo, video, audio, dessin…"
            allOptions={capacites}
            selected={selectedCapacites}
            onToggle={onToggleCapacite}
            suggestFn={suggestCapacites}
            chipColor="#FFBD00"
            chipText="black"
          />

          {/* ─── Centres d'intérêt ─── */}
          <SearchableFilterSection
            label="Centres d'intérêt"
            hint="Tape un mot — on te suggère même des thèmes proches (ex. « poisson » → mer, pêche)."
            placeholder="culture, mer, féminisme, vin…"
            allOptions={interets}
            selected={selectedInterets}
            onToggle={onToggleInteret}
            suggestFn={suggestThemes}
            chipColor="#C5BDFB"
            chipText="black"
          />
        </div>

        <div className="px-4 pb-6 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 text-white transition-transform active:scale-[0.98]"
            style={{
              background: "#8C58FA",
              borderRadius: 7,
              fontFamily: "'Syne', sans-serif",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Voir {resultCount} pigiste{resultCount > 1 ? "s" : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Section filtre avec recherche typeahead ──────────── */
function SearchableFilterSection({
  label,
  hint,
  placeholder,
  allOptions,
  selected,
  onToggle,
  suggestFn,
  chipColor,
  chipText,
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(
    () => suggestFn(query, allOptions, selected),
    [query, allOptions, selected, suggestFn]
  );

  const showSuggestions = focused || query.length > 0;

  return (
    <div className="mb-5">
      <p
        className="text-[11px] uppercase tracking-wide text-gray-500 mb-1"
        style={{ fontFamily: "'Cascadia Code', monospace" }}
      >
        {label}
      </p>
      <p
        className="text-[11px] text-gray-400 mb-2 italic"
        style={{ fontFamily: "'Cascadia Code', monospace" }}
      >
        {hint}
      </p>

      {/* Active chips */}
      {selected.size > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {Array.from(selected).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onToggle(s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 transition-transform active:scale-95"
              style={{
                background: chipColor,
                color: chipText,
                borderRadius: 9999,
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 12,
              }}
            >
              {s}
              <X size={12} />
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div
        className="flex items-center bg-gray-100 px-3 py-2"
        style={{ borderRadius: 7 }}
      >
        <Search size={16} className="text-gray-500 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={placeholder}
          className="flex-1 ml-2 outline-none bg-transparent"
          style={{
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 13,
          }}
        />
        {query && (
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setQuery("");
            }}
            aria-label="Effacer"
          >
            <X size={14} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          className="mt-2 px-1 py-1 bg-white"
          style={{
            border: "1px solid #E5E7EB",
            borderRadius: 7,
            maxHeight: 220,
            overflowY: "auto",
          }}
        >
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onToggle(s);
                setQuery("");
              }}
              className="w-full px-3 py-2 flex items-center justify-between text-left transition-colors hover:bg-gray-50 active:bg-gray-100"
              style={{
                fontFamily: "'Cascadia Code', monospace",
                fontSize: 13,
                color: "black",
              }}
            >
              <span>{s}</span>
              <span className="text-gray-400 text-[11px]">+ ajouter</span>
            </button>
          ))}
        </div>
      )}
      {showSuggestions && suggestions.length === 0 && query && (
        <div
          className="mt-2 px-3 py-3 text-center text-gray-500"
          style={{
            border: "1px solid #E5E7EB",
            borderRadius: 7,
            fontFamily: "'Cascadia Code', monospace",
            fontSize: 12,
          }}
        >
          Aucun thème ne correspond — essaie un mot proche.
        </div>
      )}
    </div>
  );
}

/* Petit icône à gauche d'une suggestion (rond coloré par type) */
function SuggestionIcon({ kind }) {
  const cfg =
    kind === "city"
      ? { bg: "#E0E7FF", color: "#4338CA", svg: <CityIconSVG /> }
      : kind === "pigiste"
        ? { bg: "#F3E8FF", color: "#7C3AED", svg: <PigisteIconSVG /> }
        : { bg: "#EDE9FE", color: "#5B21B6", svg: <CollectifIconSVG /> };
  return (
    <span
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: 32,
        height: 32,
        background: cfg.bg,
        color: cfg.color,
        borderRadius: 7,
      }}
    >
      {cfg.svg}
    </span>
  );
}

function CityIconSVG() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8 2 5 5 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-4-3-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
    </svg>
  );
}
function PigisteIconSVG() {
  return (
    <svg width="16" height="16" viewBox="0 0 22 22" fill="currentColor">
      <polygon points="11,2 21,20 1,20" />
    </svg>
  );
}
function CollectifIconSVG() {
  return (
    <svg width="16" height="16" viewBox="0 0 26 26" fill="currentColor">
      <polygon points="8,1 18,1 25,8 25,18 18,25 8,25 1,18 1,8" />
    </svg>
  );
}

/* Met en évidence la sous-chaîne qui matche dans le label */
function highlightMatch(label, query) {
  const q = query.trim();
  if (!q) return label;
  const li = norm(label).indexOf(norm(q));
  if (li < 0) return label;
  return (
    <>
      {label.slice(0, li)}
      <span style={{ fontWeight: 700, background: "#FFF3C4" }}>
        {label.slice(li, li + q.length)}
      </span>
      {label.slice(li + q.length)}
    </>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl px-4 py-2 text-xs font-bold transition-colors"
      style={{
        background: active ? "white" : "rgba(255,255,255,0.22)",
        color: active ? "#8C58FA" : "white",
        fontFamily: "'Cascadia Code', monospace",
      }}
    >
      {children}
    </button>
  );
}

// Sous-titre qui suggère de zoomer si on est trop loin
function ZoomHint() {
  // ZoomHint vit en dehors du MapContainer donc on ne peut pas
  // utiliser useMap directement — on évite ce sous-composant ici
  // mais on garde la possibilité d'ajouter un message statique.
  return null;
}
