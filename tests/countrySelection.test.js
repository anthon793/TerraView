import test from 'node:test';
import assert from 'node:assert/strict';
import { selectCountry, selectCountryByName, closePanel, subscribe } from '../src/store/countryStore.js';
import { getCountry } from '../src/utils/countryMatcher.js';
import countries from '../src/data/countries.js';

test('each selection publishes one complete update without network access', t => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw Error('Offline'); });
  const updates = [];
  const unsubscribe = subscribe(state => updates.push(state));
  t.after(() => {
    unsubscribe();
    closePanel();
  });
  updates.length = 0;
  selectCountry({ id: 'NGA', properties: { name: 'Nigeria' } });
  selectCountryByName('Japan');
  selectCountry({ id: '-99', properties: { name: 'Northern Cyprus' } });
  assert.equal(updates.length, 3);
  assert.deepEqual(updates[0].countryData.capital, ['Abuja']);
  assert.equal(updates[1].countryData.cca3, 'JPN');
  assert.equal(updates[2].countryData, null);
  assert.equal(updates[2].selectedCountryName, 'Northern Cyprus');
  assert.deepEqual(updates[2].localFacts, []);
  assert.equal(fetch.mock.callCount(), 0);
});

test('ISO codes resolve every record and nonstandard map IDs fall back to names', () => {
  for (const country of countries) {
    assert.equal(getCountry(country.cca3), country);
    assert.equal(getCountry(country.cca2), country);
  }
  assert.equal(getCountry({ id: 'SDS', properties: { name: 'South Sudan' } }).cca3, 'SSD');
  assert.equal(getCountry({ id: 'OSA', properties: { name: 'Kosovo' } }).cca2, 'XK');
  assert.equal(getCountry('Somaliland'), null);
});
