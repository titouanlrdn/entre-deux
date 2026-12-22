# Entre-Deux

Noter ses idées de tâches dans la journée, puis remplir ses temps libres selon la durée, l'heure et le lieu.

Site : https://titouanlrdn.github.io/entre-deux/ (GitHub Pages, branche `main`, racine)

- `index.html` : l'appli ; `sync.js` : synchronisation et fusion entre appareils ; `sw.js` : ouverture hors connexion ; `supabase.js` : bibliothèque supabase-js 2.121.0.
- Données : projet Supabase « Chrono », table `entre_deux` (une ligne par compte, sécurité par ligne). Voir `docs/table.sql`.
- Tests : `node --test tests/*.cjs`
- Après une modification, augmenter le numéro de `VERSION` dans `sw.js`.
