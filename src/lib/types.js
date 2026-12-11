export const TYPES = {
  normal: { color: '#A8A77A', pt: 'Normal' },
  fire: { color: '#EE8130', pt: 'Fogo' },
  water: { color: '#6390F0', pt: 'Água' },
  electric: { color: '#F7D02C', pt: 'Elétrico' },
  grass: { color: '#7AC74C', pt: 'Planta' },
  ice: { color: '#96D9D6', pt: 'Gelo' },
  fighting: { color: '#C22E28', pt: 'Lutador' },
  poison: { color: '#A33EA1', pt: 'Veneno' },
  ground: { color: '#E2BF65', pt: 'Terra' },
  flying: { color: '#A98FF3', pt: 'Voador' },
  psychic: { color: '#F95587', pt: 'Psíquico' },
  bug: { color: '#A6B91A', pt: 'Inseto' },
  rock: { color: '#B6A136', pt: 'Pedra' },
  ghost: { color: '#735797', pt: 'Fantasma' },
  dragon: { color: '#6F35FC', pt: 'Dragão' },
  dark: { color: '#705746', pt: 'Sombrio' },
  steel: { color: '#B7B7CE', pt: 'Aço' },
  fairy: { color: '#D685AD', pt: 'Fada' }
};
export const typeColor = (t) => TYPES[t]?.color ?? '#888';

export const REGIONS = [
  { id: 'all', name: 'Todas', start: 1, end: 1025 },
  { id: 'kanto', name: 'Kanto', start: 1, end: 151 },
  { id: 'johto', name: 'Johto', start: 152, end: 251 },
  { id: 'hoenn', name: 'Hoenn', start: 252, end: 386 },
  { id: 'sinnoh', name: 'Sinnoh', start: 387, end: 493 },
  { id: 'unova', name: 'Unova', start: 494, end: 649 },
  { id: 'kalos', name: 'Kalos', start: 650, end: 721 },
  { id: 'alola', name: 'Alola', start: 722, end: 809 },
  { id: 'galar', name: 'Galar', start: 810, end: 905 },
  { id: 'paldea', name: 'Paldea', start: 906, end: 1025 }
];
