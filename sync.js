/* Synchronisation d'Entre-Deux avec Supabase.
   Une ligne par compte dans la table `entre_deux`. Tout est d'abord gardé sur
   l'appareil, puis fusionné avec la version en ligne : deux appareils peuvent
   donc ajouter des idées en même temps, même hors connexion. */
(function (racine) {
  const estObjet = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const aDesId = x => Array.isArray(x) && x.every(e => estObjet(e) && e.id != null);
  const copie = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));

  // Comparaison insensible à l'ordre des clés (jsonb ne le conserve pas)
  function canon(x) {
    if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
    if (estObjet(x)) return '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
    return x === undefined ? 'null' : JSON.stringify(x);
  }
  const egal = (a, b) => (a === undefined) === (b === undefined) && canon(a) === canon(b);

  // Fusion à trois : base = dernière version commune
  function fusion(base, local, distant) {
    if (egal(local, base)) return copie(distant);
    if (egal(distant, base)) return copie(local);
    if (estObjet(local) && estObjet(distant)) {
      const b = estObjet(base) ? base : {}, res = {};
      new Set([...Object.keys(local), ...Object.keys(distant)]).forEach(k => {
        const v = fusion(b[k], local[k], distant[k]);
        if (v !== undefined) res[k] = v;
      });
      return res;
    }
    if (aDesId(local) && aDesId(distant)) {
      const parId = l => Object.fromEntries((aDesId(l) ? l : []).map(e => [e.id, e]));
      const res = fusion(parId(base), parId(local), parId(distant));
      const ordre = [...new Set([...local, ...distant].map(e => e.id))];
      return ordre.filter(id => res[id]).map(id => res[id]);
    }
    return copie(local);
  }

  function creerSync({ client, uid, stockage, surDonnees, surErreur }) {
    const cle = 'entre-deux.doc.' + uid;
    let etat = { local: null, base: undefined, sale: false };
    try { const v = JSON.parse(stockage.getItem(cle)); if (v && v.local) etat = v; } catch (e) {}
    const garder = () => { try { stockage.setItem(cle, JSON.stringify(etat)); } catch (e) {} };
    let actif = true, enCours = null, encore = false, version = 0;

    async function lire() {
      const { data, error } = await client.from('entre_deux').select('donnees').eq('user_id', uid).maybeSingle();
      if (error) throw error;
      return data ? data.donnees : undefined;
    }
    async function passe() {
      const distant = await lire();
      if (!actif || (distant === undefined && !etat.local)) return;
      const v0 = version, envoye = copie(etat.local);
      let commun;
      if (!etat.local) commun = distant;
      else if (distant === undefined) commun = envoye;
      else commun = fusion(etat.sale ? etat.base : envoye, envoye, distant);
      if (distant === undefined || !egal(commun, distant)) {
        const { error } = await client.from('entre_deux').upsert({ user_id: uid, donnees: commun, maj: new Date().toISOString() });
        if (error) throw error;
      }
      if (!actif) return;
      const modifie = version !== v0;            // saisie pendant l'envoi
      const avant = etat.local;
      etat = { local: modifie ? fusion(envoye, etat.local, commun) : copie(commun), base: copie(commun), sale: modifie };
      garder();
      if (modifie) encore = true;
      if (!egal(avant, etat.local)) surDonnees(copie(etat.local));
    }
    function synchroniser() {
      if (!actif) return Promise.resolve();
      if (enCours) { encore = true; return enCours; }
      enCours = (async () => {
        try { do { encore = false; await passe(); } while (encore && actif); }
        catch (e) { if (actif && surErreur) surErreur(e); }
        finally { enCours = null; }
      })();
      return enCours;
    }
    return {
      get donnees() { return copie(etat.local); },
      get enAttente() { return etat.sale; },
      synchroniser, lire,
      enregistrer(d) { etat.local = copie(d); etat.sale = true; version++; garder(); return synchroniser(); },
      arreter() { actif = false; }
    };
  }
  racine.EDSync = { creerSync, fusion, egal };
})(typeof window !== 'undefined' ? window : globalThis);
