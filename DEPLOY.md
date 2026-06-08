# Déploiement Vercel — brev-app

## Infos du projet Vercel

- **Compte / org** : `soizics-projects` (team id `team_NtGj09YZjXNJ3nmM7dNKwnM2`)
- **Project name** : `brev-app`
- **Project ID** : `prj_ZQJjLWpA2TPZQGN22Wyma8DPKnT2`
- **URL prod** : https://brev-app-pi.vercel.app
- **Dashboard** : https://vercel.com/soizics-projects/brev-app

## Déployer depuis un nouvel ordi

### 1. Installer + se connecter
```bash
npm i -g vercel
vercel login          # compte: soizicmenuet-4741
```

### 2. Lier le dossier local au projet Vercel
Depuis la racine du dossier `brev-app/` :
```bash
vercel link --yes \
  --project brev-app \
  --scope soizics-projects
```
Ça recrée le dossier `.vercel/` avec les bons IDs (le dossier est gitignoré, normal).

### 3. Push en prod
```bash
vercel --prod --yes
```

## Notes

- Le repo GitHub `joeauvinet-lab/Brev` n'est PAS connecté à Vercel (Login Connection GitHub manquante sur le compte). Les déploiements se font donc par upload direct via la CLI, pas par push git.
- Pour activer le déploiement auto sur push, il faudra connecter GitHub depuis https://vercel.com/account/login-connections puis lier le repo dans le dashboard du projet.
- Build settings utilisés (auto-détectés par Vercel pour Vite) :
  - Build command : `vite build` (via `npm run build`)
  - Output directory : `dist`
  - Install command : `npm install`
