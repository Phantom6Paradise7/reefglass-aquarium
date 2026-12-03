'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { species, invertebrates } = require('../Aquarium/tank.js');

const animals = { ...species, ...invertebrates };

function loadNormalize() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'Aquarium', 'app.js'), 'utf8');
  const match = src.match(/const normalize\s*=\s*[^\n;]+;/);
  assert.ok(match, 'normalize helper should exist in Aquarium/app.js');
  return vm.runInNewContext(`${match[0]}\nnormalize;`);
}

function searchAnimals(normalize, query) {
  const q = normalize(query);
  return Object.entries(animals)
    .filter(([, animal]) => normalize(`${animal.name} ${animal.latin}`).includes(q))
    .map(([, animal]) => animal.name);
}

test('search normalize collapses repeated spaces, trims, and strips diacritics', () => {
  const normalize = loadNormalize();

  assert.equal(normalize('  Blue  tang '), 'blue tang');
  assert.equal(normalize('blue - green'), 'blue green');
  assert.equal(normalize('Haddons  Carpet'), 'haddons carpet');
  assert.equal(normalize('Crème  Brûlée'), 'creme brulee');

  assert.ok(searchAnimals(normalize, 'blue  tang').includes('Blue tang'));
  assert.ok(searchAnimals(normalize, 'blue - green').includes('Blue-green chromis'));
  assert.ok(searchAnimals(normalize, 'Haddons  Carpet').includes('Haddon’s carpet anemone'));
  assert.ok(searchAnimals(normalize, 'blué  táng').includes('Blue tang'));
});
