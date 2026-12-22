# Entre-Deux

Noter ses idées de tâches dans la journée, puis remplir ses temps libres selon la durée, l'heure et le lieu.

Site : https://titouanlrdn.github.io/entre-deux/ (GitHub Pages, branche `main`, racine)

- `index.html` : l'appli ; `sync.js` : synchronisation et fusion entre appareils ; `sw.js` : ouverture hors connexion ; `supabase.js` : bibliothèque supabase-js 2.121.0.
- Données : projet Supabase « Chrono », table `entre_deux` (une ligne par compte, sécurité par ligne). Voir `docs/table.sql`.
- Tests : `node --test tests/*.cjs`
- À chaque publication, augmenter le numéro dans `index.html` (`VERSION`), `version.json` et `sw.js`.

## Versions

1. Création (« Entre 2 »)
2. Entre-Deux : tuto, pauses de 2 min, rayon par lieu, « Bonjour prénom »
3. GitHub Pages + Supabase, connexion par e-mail
4. Paquet cadeau
5. Bouton de mise à jour et numéro de version
