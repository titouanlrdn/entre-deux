const test = require('node:test'), assert = require('node:assert');
require('../sync.js');
const { creerSync, fusion, egal } = globalThis.EDSync;
const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
function serveur() {
  const s = { ligne: undefined, coupe: false, pendantEnvoi: null, envois: 0 };
  s.client = { from: () => ({
    select: () => ({ eq: () => ({ maybeSingle: async () => s.coupe ? { error: new Error('fetch') } : { data: s.ligne ? { donnees: JSON.parse(JSON.stringify(s.ligne)) } : null } }) }),
    upsert: async l => { if (s.coupe) return { error: new Error('fetch') }; s.envois++; if (s.pendantEnvoi) { const f = s.pendantEnvoi; s.pendantEnvoi = null; f(); } s.ligne = JSON.parse(JSON.stringify(l.donnees)); return {}; }
  }) };
  return s;
}
const appareil = (s, st = mem()) => { const a = { recu: [] }; a.sync = creerSync({ client: s.client, uid: 'u', stockage: st, surDonnees: d => a.recu.push(d) }); return a; };
const doc = t => ({ name: 'A', tasks: t, places: [{ id: 'm', name: 'Maison' }] });

test('égalité sans tenir compte de l’ordre des clés', () => assert(egal({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 })));
test('fusion : ajouts des deux côtés, suppression respectée, lieux par id', () => {
  const r = fusion(doc({ x: { id: 'x' }, y: { id: 'y' } }),
    { ...doc({ y: { id: 'y' }, l: { id: 'l' } }), places: [{ id: 'm', name: 'Chez moi' }] },
    { ...doc({ x: { id: 'x' }, y: { id: 'y', done: 5 }, d: { id: 'd' } }), places: [{ id: 'm', name: 'Maison' }, { id: 'f', name: 'Forêt' }] });
  assert.deepEqual(Object.keys(r.tasks).sort(), ['d', 'l', 'y']); assert.equal(r.tasks.y.done, 5);
  assert.deepEqual(r.places, [{ id: 'm', name: 'Chez moi' }, { id: 'f', name: 'Forêt' }]);
});
test('deux appareils, dont un hors connexion', async () => {
  const s = serveur(), a = appareil(s), stB = mem(); let b = appareil(s, stB);
  await a.sync.enregistrer(doc({ x: { id: 'x' } })); await b.sync.synchroniser();
  s.coupe = true; await b.sync.enregistrer(doc({ x: { id: 'x' }, b: { id: 'b' } })); assert(b.sync.enAttente);
  s.coupe = false; await a.sync.enregistrer(doc({ x: { id: 'x' }, a: { id: 'a' } }));
  b = appareil(s, stB); await b.sync.synchroniser(); await a.sync.synchroniser();
  assert.deepEqual(Object.keys(s.ligne.tasks).sort(), ['a', 'b', 'x']);
  assert(egal(a.sync.donnees, b.sync.donnees)); assert(!b.sync.enAttente);
});
test('saisie pendant un envoi : rien ne se perd', async () => {
  const s = serveur(), a = appareil(s);
  s.pendantEnvoi = () => a.sync.enregistrer(doc({ x: { id: 'x' }, z: { id: 'z' } }));
  await a.sync.enregistrer(doc({ x: { id: 'x' } }));
  assert.deepEqual(Object.keys(s.ligne.tasks).sort(), ['x', 'z']); assert(!a.sync.enAttente);
});
test('aucun envoi inutile', async () => {
  const s = serveur(), a = appareil(s); await a.sync.enregistrer(doc({})); await a.sync.synchroniser(); await a.sync.synchroniser();
  assert.equal(s.envois, 1);
});
