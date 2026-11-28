// tests/escape.test.mjs — text din HA (stare, unit_of_measurement, friendly_name) sau din config NU ajunge în HTML ca markup.
import { fakeHass } from './fake-hass.js';

let passed = 0, failed = 0;
const ok = (label, cond, info) => { if (cond) passed++; else { failed++; console.log('FAIL', label, info || ''); } };

class El {
  constructor() { this._html = ''; }
  set innerHTML(v) { this._html = String(v); }
  get innerHTML() { return this._html; }
  attachShadow() { return new El(); }
  querySelector() { return null; }
  addEventListener() {}
  dispatchEvent() { return true; }
}
const defined = {};
globalThis.HTMLElement = El;
globalThis.customElements = { define: (n, c) => { defined[n] = c; }, get: (n) => defined[n] };
globalThis.window = { customCards: [] };

const { EnergieCasaCard } = await import(new URL('../energie-casa-card.js', import.meta.url).href);

// numele elementelor: unice (`energy-house-card` e deja al altui card din catalogul HACS)
ok('element cyber-energy-card', !!defined['cyber-energy-card']);
ok('element energie-casa-card', !!defined['energie-casa-card']);
ok('fără energy-house-card', !defined['energy-house-card']);
ok('selector: cyber-energy-card', window.customCards.map((c) => c.type).join() === 'cyber-energy-card', JSON.stringify(window.customCards));

const BAD = '"\'><img src=x onerror=alert(1)>';
const render = (config, hass) => {
  const el = new EnergieCasaCard();
  el.connectedCallback();
  el.setConfig(config);
  el.hass = hass;
  return el._root.innerHTML;
};
const clean = (label, html) => {
  const i = html.indexOf('<img');
  ok(label, i < 0, i < 0 ? '' : '… ' + html.slice(Math.max(0, i - 140), i + 40));
};
const ALL = ['header', 'tiles', 'graph', 'flow', 'consumers', 'battery', 'inverters', 'stats', 'prices', 'compact', 'compact_stats'];
const extraIds = ['sensor.x_unit', 'sensor.x_rad', 'sensor.x_power', 'sensor.x_energy', 'input_number.x_sell'];
const baseCfg = {
  tarif_entity: 'input_number.tarif_energie', pret_export_entity: 'input_number.x_sell',
  radiation_entity: 'sensor.x_rad', compact_extras: true,
  extras: [{ entity: 'sensor.x_unit', icon: 'mdi:sun', name: 'x' }],
  consumers: [{ name: 'C1', power: 'sensor.x_power', energy_today: 'sensor.x_energy' }],
};
// 1) atribute ostile pe TOATE entitățile (stări numerice, ca ramurile cu unitate să fie parcurse)
const hostile = { states: {} };
for (const [id, s] of Object.entries(fakeHass.states)) hostile.states[id] = { state: s.state, attributes: { unit_of_measurement: BAD, friendly_name: BAD, icon: BAD, device_class: BAD } };
for (const id of extraIds) hostile.states[id] = { state: '5', attributes: { unit_of_measurement: BAD, friendly_name: BAD } };
// 2) stări ostile (text în loc de număr)
const badState = { states: {} };
for (const id of Object.keys(hostile.states)) badState.states[id] = { state: BAD, attributes: { unit_of_measurement: BAD } };
// 3) texte ostile din config
const badCfg = {
  ...baseCfg,
  consumers: [{ name: BAD, icon: BAD, group: BAD, power: 'sensor.x_power' }],
  extras: [{ entity: 'sensor.x_unit', icon: BAD, name: BAD, unit: BAD }],
  deye_strings: [{ name: BAD, entity: 'sensor.x_power' }], strings: [{ name: BAD, entity: 'sensor.x_power' }],
};
const variants = [{}, { flow_style: 'open' }, { flow_layout: 'horizontal' }, { flow_layout: 'vertical', mode: 'separate', systems: [{ id: BAD, name: BAD }, { id: 'huawei', name: BAD }] }];
for (const [n, v] of variants.entries()) {
  for (const sections of [undefined, ALL]) {
    const sec = sections ? { sections } : {};
    clean(`atribute ostile v${n} ${sections ? 'secțiuni' : 'tot'}`, render({ ...baseCfg, ...v, ...sec }, hostile));
    clean(`stări ostile v${n} ${sections ? 'secțiuni' : 'tot'}`, render({ ...baseCfg, ...v, ...sec }, badState));
    clean(`config ostil v${n} ${sections ? 'secțiuni' : 'tot'}`, render({ ...badCfg, ...v, ...sec }, hostile));
  }
}
// unitatea apare în continuare, dar ca text
const shown = render({ ...baseCfg, sections: ['inverters'] }, hostile) + render({ ...baseCfg }, hostile);
ok('unitatea e afișată escapată', shown.includes('&lt;img src=x'));

console.log(`escape.test.mjs: ${passed} OK, ${failed} FAIL`);
process.exit(failed ? 1 : 0);
