const BASE = 'https://pokeapi.co/api/v2';
export const PAGE_SIZE = 20;
const cache = new Map();

const RAW = (id) =>
  `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

/** Arte oficial redimensionada (webp leve) via proxy de imagens. */
export const artwork = (id, w = 260) =>
  `https://wsrv.nl/?url=${RAW(id)}&w=${w}&output=webp&q=80`;
export const artworkOriginal = (id) => `https://${RAW(id)}`;

export const preloadImages = (ids, w = 260) =>
  ids.forEach((id) => { const i = new Image(); i.src = artwork(id, w); });

async function getJSON(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Erro ${r.status}`);
    return r.json();
  });
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}

const slim = (d) => ({
  id: d.id,
  name: d.name,
  types: d.types.map((t) => t.type.name)
});

export const getPokemon = (idOrName) => getJSON(`${BASE}/pokemon/${idOrName}`);

/** Lista paginada dentro de uma região (intervalo de ids). */
export async function listPage(region, page) {
  const first = region.start + page * PAGE_SIZE;
  const last = Math.min(first + PAGE_SIZE - 1, region.end);
  const ids = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
  return Promise.all(ids.map((id) => getPokemon(id).then(slim)));
}

export const totalPages = (region) =>
  Math.ceil((region.end - region.start + 1) / PAGE_SIZE);

export async function getSpecies(id) {
  return getJSON(`${BASE}/pokemon-species/${id}`);
}

/** Entradas da Pokédex em inglês, sem repetições. */
export function flavorEntries(species) {
  const seen = new Set();
  return species.flavor_text_entries
    .filter((e) => e.language.name === 'en')
    .map((e) => e.flavor_text.replace(/[\n\f\u00ad]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((t) => !seen.has(t) && seen.add(t));
}

/** Traduz EN -> PT-BR (MyMemory), com cache em localStorage. */
export async function translate(text) {
  const key = 'tr:' + text;
  const hit = localStorage.getItem(key);
  if (hit) return hit;
  const r = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|pt-BR`
  );
  const j = await r.json();
  const out = j?.responseData?.translatedText;
  if (!out || j.responseStatus !== 200) throw new Error('translate');
  localStorage.setItem(key, out);
  return out;
}

export const genus = (species) =>
  species.genera.find((g) => g.language.name === 'en')?.genus ?? '';

const idFromUrl = (u) => Number(u.split('/').filter(Boolean).pop());

const ITEMS = { 'thunder-stone': 'Pedra do Trovão', 'fire-stone': 'Pedra de Fogo', 'water-stone': 'Pedra da Água', 'leaf-stone': 'Pedra da Folha', 'moon-stone': 'Pedra da Lua', 'sun-stone': 'Pedra do Sol', 'shiny-stone': 'Pedra Brilhante', 'dusk-stone': 'Pedra do Anoitecer', 'dawn-stone': 'Pedra do Amanhecer', 'ice-stone': 'Pedra de Gelo' };

const REGIONS_PT = { kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: 'Unova', kalos: 'Kalos', alola: 'Alola', galar: 'Galar', paldea: 'Paldea' };
const PLACES = { 'eterna-forest': 'Floresta de Eterna', 'mt-coronet': 'Monte Coronet', 'pinwheel-forest': 'Floresta Pinwheel', 'chargestone-cave': 'Caverna Chargestone', 'twist-mountain': 'Montanha Twist', 'moss-rock': 'Rocha de Musgo', 'icy-rock': 'Rocha de Gelo', 'magnetic-field': 'Campo Magnético' };

function placeName(slug) {
  if (PLACES[slug]) return PLACES[slug];
  const r = slug.match(/^(\w+)-route-(\d+)$/);
  if (r) return `Rota ${r[2]} (${REGIONS_PT[r[1]] ?? r[1]})`;
  const t = slug.replace(/-/g, ' ');
  return 'Em ' + t.charAt(0).toUpperCase() + t.slice(1);
}

function describe(d) {
  if (!d) return '';
  const out = [];
  if (d.min_level) out.push(`Nv. ${d.min_level}`);
  if (d.item) out.push(ITEMS[d.item.name] ?? d.item.name.replace(/-/g, ' '));
  if (d.trigger?.name === 'trade') out.push(d.held_item ? `Troca com ${d.held_item.name.replace(/-/g, ' ')}` : 'Troca');
  if (d.min_happiness) out.push('Amizade');
  if (d.min_affection) out.push('Afeição');
  if (d.known_move) out.push(`Golpe ${d.known_move.name.replace(/-/g, ' ')}`);
  if (d.location) out.push(placeName(d.location.name));
  if (d.time_of_day) out.push(d.time_of_day === 'day' ? 'De dia' : 'De noite');
  if (!out.length && d.trigger?.name === 'level-up') out.push('Subir de nível');
  if (!out.length && d.trigger?.name) out.push(d.trigger.name.replace(/-/g, ' '));
  return out.join(' · ');
}

/** Cadeia evolutiva como árvore: { id, name, how, next: [...] } */
export async function getEvolutionTree(species) {
  const chain = await getJSON(species.evolution_chain.url);
  const walk = (n) => ({
    id: idFromUrl(n.species.url),
    name: n.species.name,
    how: describe(n.evolution_details?.[0]),
    next: n.evolves_to.map(walk)
  });
  return walk(chain.chain);
}

export const getMove = (url) => getJSON(url);

/** Agrupa golpes por método de aprendizado usando a entrada mais recente de cada um. */
export function groupMoves(pokemon) {
  const groups = { 'level-up': [], machine: [], egg: [], tutor: [] };
  for (const m of pokemon.moves) {
    const last = {};
    for (const d of m.version_group_details) last[d.move_learn_method.name] = d;
    for (const [method, d] of Object.entries(last)) {
      if (groups[method]) groups[method].push({ name: m.move.name, url: m.move.url, level: d.level_learned_at });
    }
  }
  groups['level-up'].sort((x, y) => x.level - y.level || x.name.localeCompare(y.name));
  for (const k of ['machine', 'egg', 'tutor']) groups[k].sort((x, y) => x.name.localeCompare(y.name));
  return groups;
}

/** Todos os nomes (1 requisição, em cache) para a busca. */
export async function listAllNames() {
  const d = await getJSON(`${BASE}/pokemon?limit=1025`);
  return d.results.map((r, i) => ({ id: i + 1, name: r.name }));
}
