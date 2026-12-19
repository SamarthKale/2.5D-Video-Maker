// The cast of Night Shift. Hero marker: Aarav's mustard hoodie; nobody else wears yellow.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const AARAV: CharSpec = { ...BASE, ns: 'aarav', coat: '#E8A81E', trousers: '#27304A', accent: '#E8A81E', headShape: 'egg', headTilt: 0.04, bodyShape: 'barrel' };
export const MEERA: CharSpec = { ...BASE, ns: 'meera', coat: '#12807E', trousers: '#F4EBD6', accent: '#12807E', headShape: 'bean', headTilt: -0.05, bodyShape: 'bell' };
export const ZOMBIE: CharSpec = { ...MEERA, ns: 'zombie', coat: '#3E6660', accent: '#3E6660', bite: true };
export const INFECTED: CharSpec[] = ['#5E6638', '#4A5468', '#7A4632', '#54485E', '#43584C'].map((c, i) => ({ ...BASE, ns: 'infected', coat: c, trousers: ['#2E2A28', '#33302E', '#25282C'][i % 3], accent: '#222', headShape: (['squircle', 'egg', 'bean'] as const)[i % 3], bodyShape: (['bean', 'barrel', 'bell'] as const)[i % 3], eyes: 'ring', mouth: (['teeth', 'open'] as const)[i % 2], brow: 0.6 }));

// The four goons of the lane. Nobody wears yellow but Aarav.
export const GOONS: CharSpec[] = [
  { ...BASE, ns: 'goon', goonK: 1, coat: '#3E5A8A', trousers: '#2A2620', accent: '#3E5A8A', headShape: 'bean', bodyShape: 'barrel', hairStyle: 'curls', headTilt: -0.04 },
  { ...BASE, ns: 'goon', goonK: 0, coat: '#B0202A', trousers: '#1E1E26', accent: '#B0202A', headShape: 'squircle', bodyShape: 'stout', mustache: true, hairStyle: 'slick', headTilt: 0.03 },
  { ...BASE, ns: 'goon', goonK: 2, coat: '#1A1A20', trousers: '#4A4038', accent: '#1A1A20', headShape: 'round', bodyShape: 'stout', headTilt: 0.02 },
  { ...BASE, ns: 'goon', goonK: 3, coat: '#4A6A3A', trousers: '#22242C', accent: '#4A6A3A', headShape: 'egg', bodyShape: 'bean', hat: 'cap', hatCol: '#2A2A30', headTilt: -0.03 },
];
