export const currentUser = {
  id: 1,
  name: "Marie Dupont",
  avatar: "MD",
  city: "Paris",
  specialties: ["Culture", "Société", "Environnement"],
  collectif: "Collectif Plume 75",
};

export const piges = [
  { id: 1, titre: "Le renouveau des épiceries coopératives", media: "Le Monde", redacteur: "Sophie Martin", date: "2025-11-10", statut: "acceptee", paye: true, montant: 420 },
  { id: 2, titre: "Portraits de soignants en burn-out", media: "Libération", redacteur: "Thomas Leroux", date: "2025-11-05", statut: "en_attente", paye: false, montant: 380 },
  { id: 3, titre: "L'essor du vélo cargo en ville", media: "Le Figaro", redacteur: "Camille Roux", date: "2025-10-28", statut: "refusee", paye: false, montant: 0 },
  { id: 4, titre: "Ces jeunes qui quittent Paris", media: "Télérama", redacteur: "Inès Morel", date: "2025-10-20", statut: "acceptee", paye: false, montant: 550 },
  { id: 5, titre: "Intelligence artificielle et presse écrite", media: "Médiapart", redacteur: "Paul Girard", date: "2025-10-15", statut: "en_attente", paye: false, montant: 300 },
  { id: 6, titre: "La crise du logement étudiant à Lyon", media: "Lyon Capitale", redacteur: "Julie Bernard", date: "2025-10-08", statut: "acceptee", paye: true, montant: 250 },
  { id: 7, titre: "Reportage : les sans-abri en hiver", media: "L'Humanité", redacteur: "Marc Petit", date: "2025-09-30", statut: "refusee", paye: false, montant: 0 },
  { id: 8, titre: "La mode secondaire cartonne", media: "Elle", redacteur: "Lucie Faure", date: "2025-09-22", statut: "acceptee", paye: true, montant: 600 },
];

export const ficheMedias = [
  {
    id: 1,
    nom: "Le Monde",
    logo: "LM",
    couleur: "#1a1a2e",
    secteurs: ["Politique", "Société", "Culture"],
    jourConf: "Mardi",
    tarifs: { article: "250–600€", reportage: "600–1200€" },
    tauxReponse: 72,
    contacts: 3,
    ressources: [
      { label: "Guide de la pige – Le Monde", url: "#" },
      { label: "Ours du journal", url: "#" },
    ],
    note: "Préférer les sujets société/enquête. Réponse sous 2 semaines en général.",
    contributeurs: ["Marie D.", "Alex T.", "Leïla M."],
  },
  {
    id: 2,
    nom: "Libération",
    logo: "LB",
    couleur: "#c0392b",
    secteurs: ["Société", "Politique", "Sport"],
    jourConf: "Lundi",
    tarifs: { article: "200–500€", reportage: "500–1000€" },
    tauxReponse: 58,
    contacts: 2,
    ressources: [
      { label: "Ours Libération", url: "#" },
    ],
    note: "Apprécie les angles originaux. Conf le lundi matin.",
    contributeurs: ["Marie D.", "Tom B."],
  },
  {
    id: 3,
    nom: "Télérama",
    logo: "TR",
    couleur: "#27ae60",
    secteurs: ["Culture", "Cinéma", "Musique"],
    jourConf: "Mercredi",
    tarifs: { article: "300–700€", reportage: "700–1500€" },
    tauxReponse: 85,
    contacts: 4,
    ressources: [
      { label: "Guide pigistes Télérama", url: "#" },
    ],
    note: "Très réactif. Culture & médias en priorité.",
    contributeurs: ["Alice R.", "Marie D.", "Paul S.", "Clara B."],
  },
  {
    id: 4,
    nom: "Médiapart",
    logo: "MP",
    couleur: "#e67e22",
    secteurs: ["Investigation", "Politique", "Société"],
    jourConf: "Jeudi",
    tarifs: { article: "350–800€", reportage: "800–2000€" },
    tauxReponse: 45,
    contacts: 1,
    ressources: [],
    note: "Long formats uniquement. Processus de validation long.",
    contributeurs: ["Marie D."],
  },
];

export const ficheRedacteurs = [
  {
    id: 1,
    prenom: "Sophie",
    nom: "Martin",
    email: "s.martin@lemonde.fr",
    tel: "06 12 34 56 78",
    media: "Le Monde",
    secteur: "Société",
    fonction: "Cheffe de rubrique",
    avatar: "SM",
    couleur: "#1a1a2e",
    historique: [
      { date: "2025-11-10", sujet: "Épiceries coopératives", statut: "acceptee" },
      { date: "2025-09-03", sujet: "Agriculture urbaine", statut: "acceptee" },
      { date: "2025-07-15", sujet: "Logement social", statut: "refusee" },
    ],
  },
  {
    id: 2,
    prenom: "Thomas",
    nom: "Leroux",
    email: "t.leroux@liberation.fr",
    tel: "06 98 76 54 32",
    media: "Libération",
    secteur: "Santé",
    fonction: "Rédacteur en chef adjoint",
    avatar: "TL",
    couleur: "#c0392b",
    historique: [
      { date: "2025-11-05", sujet: "Burn-out soignants", statut: "en_attente" },
      { date: "2025-08-20", sujet: "Désert médical", statut: "acceptee" },
    ],
  },
  {
    id: 3,
    prenom: "Inès",
    nom: "Morel",
    email: "i.morel@telerama.fr",
    tel: "06 55 44 33 22",
    media: "Télérama",
    secteur: "Culture",
    fonction: "Rédactrice",
    avatar: "IM",
    couleur: "#27ae60",
    historique: [
      { date: "2025-10-20", sujet: "Jeunes quittant Paris", statut: "acceptee" },
      { date: "2025-06-10", sujet: "Festival d'Avignon", statut: "acceptee" },
      { date: "2025-04-05", sujet: "Cinéma indépendant", statut: "en_attente" },
    ],
  },
  {
    id: 4,
    prenom: "Paul",
    nom: "Girard",
    email: "p.girard@mediapart.fr",
    tel: "07 11 22 33 44",
    media: "Médiapart",
    secteur: "Investigation",
    fonction: "Journaliste",
    avatar: "PG",
    couleur: "#e67e22",
    historique: [
      { date: "2025-10-15", sujet: "IA et presse", statut: "en_attente" },
    ],
  },
];

export const pigistes = [
  { id: 1, prenom: "Marie", nom: "Dupont", avatar: "MD", city: "Paris 11e", specialties: ["Culture", "Société"], collectif: "Collectif Plume 75", lat: 48.8588, lng: 2.3745, isMe: true },
  { id: 2, prenom: "Alex", nom: "Torres", avatar: "AT", city: "Paris 18e", specialties: ["Politique", "International"], collectif: "Collectif Plume 75", lat: 48.8918, lng: 2.3527 },
  { id: 3, prenom: "Leïla", nom: "Mansouri", avatar: "LM", city: "Paris 20e", specialties: ["Société", "Immigration"], collectif: null, lat: 48.8633, lng: 2.3988 },
  { id: 4, prenom: "Tom", nom: "Basset", avatar: "TB", city: "Montreuil", specialties: ["Économie", "Social"], collectif: "Collectif Est Parisien", lat: 48.8641, lng: 2.4480 },
  { id: 5, prenom: "Clara", nom: "Beaumont", avatar: "CB", city: "Vincennes", specialties: ["Environnement", "Science"], collectif: null, lat: 48.8481, lng: 2.4396 },
];

export const collectifs = [
  { id: 1, nom: "Collectif Plume 75", membres: 12, city: "Paris", description: "Pigistes spécialisés culture et société en Île-de-France" },
  { id: 2, nom: "Collectif Est Parisien", membres: 7, city: "Est parisien", description: "Journalistes indépendants du 93 et 94" },
  { id: 3, nom: "La Plume Libre", membres: 20, city: "Lyon", description: "Réseau national de pigistes toutes spécialités" },
];

export const conversations = [
  {
    id: 1,
    contact: { prenom: "Alex", nom: "Torres", avatar: "AT" },
    messages: [
      { id: 1, from: "them", texte: "Salut Marie ! Tu as une fiche pour Le Monde ?", heure: "10:32" },
      { id: 2, from: "me", texte: "Oui ! Je te l'envoie tout de suite 🗂️", heure: "10:34" },
      { id: 3, from: "me", texte: "[Fiche : Le Monde]", heure: "10:34", fiche: { type: "media", id: 1, nom: "Le Monde" } },
      { id: 4, from: "them", texte: "Super merci !! Très utile", heure: "10:36" },
    ],
    nonLu: 0,
  },
  {
    id: 2,
    contact: { prenom: "Leïla", nom: "Mansouri", avatar: "LM" },
    messages: [
      { id: 1, from: "them", texte: "Salut ! Tu connais quelqu'un à Médiapart ?", heure: "Hier" },
      { id: 2, from: "me", texte: "J'ai Paul Girard, journaliste investigation. Je te passe sa fiche ?", heure: "Hier" },
      { id: 3, from: "them", texte: "Oui avec plaisir !", heure: "Hier" },
    ],
    nonLu: 1,
  },
  {
    id: 3,
    contact: { prenom: "Clara", nom: "Beaumont", avatar: "CB" },
    messages: [
      { id: 1, from: "them", texte: "Hello ! On se retrouve au café pigistes jeudi ?", heure: "Lun" },
      { id: 2, from: "me", texte: "Avec plaisir ! 15h ça te va ?", heure: "Lun" },
      { id: 3, from: "them", texte: "Parfait 👌", heure: "Lun" },
    ],
    nonLu: 0,
  },
];

export const actus = [
  {
    id: 1,
    redacteur: ficheRedacteurs[0],
    type: "changement_poste",
    ancienPoste: "Journaliste société",
    nouveauPoste: "Cheffe de rubrique société",
    ancienMedia: "Le Monde",
    nouveauMedia: "Le Monde",
    date: "Il y a 3 jours",
    linkedIn: "#",
  },
  {
    id: 2,
    redacteur: ficheRedacteurs[1],
    type: "changement_media",
    ancienPoste: "Journaliste santé",
    nouveauPoste: "Rédacteur en chef adjoint",
    ancienMedia: "Le Parisien",
    nouveauMedia: "Libération",
    date: "Il y a 1 semaine",
    linkedIn: "#",
  },
  {
    id: 3,
    redacteur: ficheRedacteurs[2],
    type: "changement_secteur",
    ancienPoste: "Rédactrice cinéma",
    nouveauPoste: "Rédactrice culture & société",
    ancienMedia: "Télérama",
    nouveauMedia: "Télérama",
    date: "Il y a 2 semaines",
    linkedIn: "#",
  },
];

export const evenements = [
  { id: 1, titre: "Deadline — Épiceries coopératives", media: "Le Monde", date: "2025-11-18", type: "deadline", couleur: "#ef4444" },
  { id: 2, titre: "Conf. rédac. Le Monde", date: "2025-11-19", type: "conference", couleur: "#6366f1" },
  { id: 3, titre: "Envoi — Burn-out soignants", media: "Libération", date: "2025-11-20", type: "envoi", couleur: "#f59e0b" },
  { id: 4, titre: "Conf. rédac. Télérama", date: "2025-11-26", type: "conference", couleur: "#6366f1" },
  { id: 5, titre: "Relance — IA et presse", media: "Médiapart", date: "2025-11-22", type: "relance", couleur: "#8b5cf6" },
];
