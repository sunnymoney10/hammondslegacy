// Hammonds Legacy Homes — shared site script.
// The site follows the real sun over Wilson, NC: dusk tokens after sunset, live sun and roof-energy cards,
// and the Lincoln House plan drawn from working drawing 421010WNT (simplified to room outlines).
(() => {
const LAT = 35.7213, LON = -77.9155, TZ = 'America/New_York', RAD = Math.PI / 180;
const FACING = 0; // the front of Lincoln House faces north (owner, Dec 11 2026)

// ?t=18:30 previews another time of day (for reviews and screenshots)
const NOW = new Date();
const q = new URLSearchParams(location.search).get('t');
function wilsonMin(d) { const p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d); return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value; }
const nowMin = wilsonMin(NOW);
const viewMin = q && /^\d{1,2}:\d{2}$/.test(q) ? (+q.split(':')[0]) * 60 + +q.split(':')[1] : nowMin;
const at = m => new Date(NOW.getTime() + (m - nowMin) * 6e4);
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
const label = m => fmt.format(at(((m % 1440) + 1440) % 1440));

function sunAt(date) { const d = date.getTime() / 864e5 + 2440587.5 - 2451545; const g = (357.529 + .98560028 * d) * RAD, qq = 280.459 + .98564736 * d; const L = (qq + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = (23.439 - 3.6e-7 * d) * RAD; const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)); const gmst = (18.697374558 + 24.06570982441908 * d) % 24; const ha = (gmst * 15 + LON) * RAD - ra, la = LAT * RAD; const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha)); const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha)); return { alt: alt / RAD, az: ((az / RAD) + 360) % 360 }; }
// the real roof: two slopes facing the sides of the house (about 21° and 13°); 6 kW split across them
function slopeKW(s, az, tilt) { const z = (90 - s.alt) * RAD; const am = 1 / (Math.cos(z) + .50572 * Math.pow(96.07995 - (90 - s.alt), -1.6364)); const dni = 1353 * Math.pow(.7, Math.pow(am, .678)); const t = tilt * RAD; const ci = Math.cos(z) * Math.cos(t) + Math.sin(z) * Math.sin(t) * Math.cos((s.az - az) * RAD); return 3 * (dni * Math.max(0, ci) + .1 * dni * (1 + Math.cos(t)) / 2) / 1000 * .85; }
function kWAt(d) { const s = sunAt(d); return s.alt <= 0 ? 0 : slopeKW(s, (FACING + 90) % 360, 21) + slopeKW(s, (FACING + 270) % 360, 13); }
function day() { let rise = 420, set = 1020, kwh = 0, prev = sunAt(at(0)).alt; const hours = [];
  for (let m = 5; m < 1440; m += 5) { const d = at(m), a = sunAt(d).alt; if (prev < -.83 && a >= -.83) rise = m; if (prev >= -.83 && a < -.83) set = m; prev = a; kwh += kWAt(d) * 5 / 60; }
  for (let h = 0; h < 24; h++) hours.push(sunAt(at(h * 60 + 30)).alt > 0); return { rise, set, kwh, hours }; }
const compass = b => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(b / 45) % 8];

const s = sunAt(at(viewMin)), D = day(), night = s.alt < -1;
document.documentElement.classList.toggle('night', night);

const set = (sel, v) => document.querySelectorAll(sel).forEach(el => { el.textContent = v; });
set('[data-sun=time]', label(viewMin));
set('[data-sun=line]', s.alt > 0 ? `Sun ${Math.round(s.alt)}° up in the ${compass(s.az)}.` : 'The sun is down. The porch light is on.');
set('[data-sun=range]', `${label(D.rise)} to ${label(D.set)}`);
set('[data-sun=kwh]', Math.round(D.kwh));
set('[data-sun=share]', `about ${Math.round(D.kwh / 29 * 100)}% of an average US home's day`);
const kw = kWAt(at(viewMin));
if (s.alt > 0) { set('[data-sun=k]', 'Daylight on the roof'); set('[data-sun=big]', kw.toFixed(1)); set('[data-sun=unit]', 'kW'); set('[data-sun=note]', 'from 6 kW on the east and west slopes, clear sky. An estimate, not a spec.'); }
else { const r = label(D.rise).split(' '); set('[data-sun=k]', 'Next sunrise'); set('[data-sun=big]', r[0]); set('[data-sun=unit]', r[1]); set('[data-sun=note]', viewMin < D.rise ? 'Still dark in Wilson.' : 'The sun has set over Wilson. Lamps on.'); }
document.querySelectorAll('[data-sun=hours]').forEach(el => { el.innerHTML = ''; D.hours.forEach((sun, h) => { const i = document.createElement('i'); i.className = (sun ? 'sun' : '') + (Math.floor(viewMin / 60) === h ? ' now' : ''); el.append(i); }); });

// ---- the Lincoln House plan (feet; x across the 25′ width, y from the back wall to the porch) ----
const ROOMS = [
  { id: 'bed2', name: 'Bedroom 2', r: [0, 0, 10.7, 11.3], href: 'walkthrough.html#walk' },
  { id: 'flex', name: 'Flex room', r: [0, 15.9, 10.7, 27.4], href: 'walkthrough.html#walk' },
  { id: 'kitchen', name: 'Kitchen', r: [0, 27.4, 10.7, 38.4], href: 'walkthrough.html#kitchen' },
  { id: 'dining', name: 'Dining', r: [0, 38.4, 12.8, 50.5], href: 'walkthrough.html#dining' },
  { id: 'bed1', name: 'Bedroom 1', r: [14.25, 0, 25, 13.6], href: 'walkthrough.html#walk' },
  { id: 'bath1', name: 'Bath 1', r: [15.9, 13.6, 25, 19.1], small: 1 },
  { id: 'bath2', name: 'Bath 2', r: [19.6, 19.1, 25, 29.5], small: 1 },
  { id: 'laundry', name: 'Laundry', r: [15.9, 21.4, 19.6, 25.2], small: 1 },
  { id: 'pantry', name: 'Pantry', r: [15.9, 25.2, 19.6, 29.5], small: 1 },
  { id: 'living', name: 'Living room', r: [14.25, 29.5, 25, 45.5], href: 'walkthrough.html#walk' },
  { id: 'porch', name: 'Porch', r: [12.8, 45.5, 25, 50.5], href: 'walkthrough.html#walk', open: 1 },
];
const WALLS = 'M0 0H25V45.5M25 45.5V50.5M12.8 50.5H0V0M12.8 45.5V50.5M12.8 45.5H25M0 11.3H10.7M0 15.9H10.7M0 13.6H10.7M10.7 0V27.4M0 27.4H10.7M14.25 0V27.4M14.25 13.6H25M15.9 13.6V29.5M15.9 19.1H25M19.6 19.1V29.5M15.9 21.4H19.6M15.9 25.2H19.6M14.25 29.5H25M10.7 9H14.25';
function drawPlan(svg) {
  const NS = 'http://www.w3.org/2000/svg', full = svg.dataset.plan === 'full', lit = svg.dataset.lit;
  svg.setAttribute('viewBox', full ? '-3 -3 31 60' : '-1.5 -1.5 28 53.5');
  let h = '';
  for (const R of ROOMS) { const [x0, y0, x1, y1] = R.r; const on = lit === 'all' ? !R.small : lit === R.id;
    h += `<rect class="${on ? 'sunfill' : 'room'}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`; }
  h += `<g class="rays"></g><path class="w" d="${WALLS}"/>`;
  if (full) for (const R of ROOMS) { const [x0, y0, x1, y1] = R.r; h += `<text x="${(x0 + x1) / 2}" y="${(y0 + y1) / 2}" text-anchor="middle" dominant-baseline="middle" class="${R.small ? 'rl small' : 'rl'}">${R.name}</text>`; }
  if (full) h += `<g class="north" transform="translate(12.5 54.4)"><path d="M0 1.4 L1 -1 L0 -.45 L-1 -1Z"/><text x="0" y="2.9" text-anchor="middle" class="rl small">North, to Lincoln Street</text></g>`;
  svg.innerHTML = h;
  // sunlight entering from the sun's real direction (north is at the front of the house, at the bottom of the plan)
  if (s.alt > 0) { const rel = (s.az - FACING) * RAD; const ux = -Math.sin(rel), uy = Math.cos(rel); const g = svg.querySelector('.rays'), far = full ? 33 : 40, near = full ? 27.5 : 31, gap = full ? 7 : 9;
    for (let i = -2; i <= 2; i++) { const cx = 12.5 + uy * i * gap, cy = 25.25 - ux * i * gap; const l = document.createElementNS(NS, 'line'); l.setAttribute('class', 'ray');
      l.setAttribute('x1', cx - ux * far); l.setAttribute('y1', cy - uy * far); l.setAttribute('x2', cx - ux * near); l.setAttribute('y2', cy - uy * near); g.append(l); } }
  if (full) svg.querySelectorAll('.rl').forEach((t, i) => { const R = ROOMS[i]; if (R && R.href) { t.style.cursor = 'pointer'; t.addEventListener('click', () => location.href = R.href); } });
}
document.querySelectorAll('svg[data-plan]').forEach(drawPlan);

// ---- menu: close the sheet after choosing, or on Escape ----
document.querySelectorAll('.menu').forEach(m => { m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape') m.open = false; }); });

// ---- reveal on scroll ----
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
document.querySelectorAll('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));
})();
