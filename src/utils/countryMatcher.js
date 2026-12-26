import countries from '../data/countries.js';

function normalize(name) {
  return name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const byCode = new Map();
const byName = new Map();
for (const country of countries) {
  byCode.set(country.cca3, country);
  byCode.set(country.cca2, country);
  byName.set(normalize(country.name.official), country);
  byName.set(normalize(country.name.common), country);
}

const aliases = {
  uk: 'GBR', greatbritain: 'GBR', russianfederation: 'RUS',
  czechrepublic: 'CZE', burma: 'MMR', ivorycoast: 'CIV',
  easttimor: 'TLS', macedonia: 'MKD', swaziland: 'SWZ',
};

// Prefer an ISO code over a partial name (e.g. Guinea vs. Equatorial Guinea).
export function getCountry(featureOrName) {
  if (typeof featureOrName === 'string') {
    const name = normalize(featureOrName);
    return byName.get(name) ?? byCode.get(aliases[name] ?? name.toUpperCase()) ?? null;
  }
  const props = featureOrName?.properties;
  if (!props) return null;
  const code = featureOrName.id || props.ISO_A3 || props.ADM0_A3 || props.iso_a3;
  const name = props.NAME || props.name || props.ADMIN || props.NAME_ENG || props.NAME_EN;
  return byCode.get(String(code).toUpperCase()) ?? (name ? getCountry(name) : null);
}
