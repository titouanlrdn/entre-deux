const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const lire = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('même numéro de version partout', () => {
  const v = JSON.parse(lire('version.json')).version;
  assert.equal(+lire('index.html').match(/const VERSION = (\d+)/)[1], v);
  assert.equal(+lire('sw.js').match(/PREFIXE \+ '(\d+)'/)[1], v);
});
