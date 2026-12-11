<script>
  import { typeColor, TYPES } from './types.js';
  import { artwork, artworkOriginal } from './api.js';
  let { pokemon } = $props();
  const color = $derived(typeColor(pokemon.types[0]));
  let loaded = $state(false);
  let img = $state();
  $effect(() => { if (img?.complete && img.naturalWidth) loaded = true; });
  const color2 = $derived(typeColor(pokemon.types[1] ?? pokemon.types[0]));
</script>

<a class="card" href="/pokemon/{pokemon.id}" style="--c:{color}; --c2:{color2}">
  <span class="num">#{String(pokemon.id).padStart(4, '0')}</span>
  <div class="art" class:loaded>
    <img bind:this={img} src={artwork(pokemon.id)} alt={pokemon.name} loading="lazy" decoding="async"
      onload={() => (loaded = true)}
      onerror={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = 1; e.currentTarget.src = artworkOriginal(pokemon.id); } }} />
  </div>
  <h3>{pokemon.name}</h3>
  <div class="types">
    {#each pokemon.types as t}<span>{TYPES[t]?.pt ?? t}</span>{/each}
  </div>
</a>

<style>
  .card { position: relative; display: flex; flex-direction: column; align-items: center; padding: 1rem; border-radius: 20px; color: #fff; text-decoration: none;
    background: linear-gradient(145deg, var(--c), color-mix(in srgb, var(--c2) 70%, #000 12%));
    transition: transform .25s ease, box-shadow .25s ease; overflow: hidden; }
  .card::before { content: ''; position: absolute; right: -30px; top: -30px; width: 140px; height: 140px; border-radius: 50%; background: rgba(255,255,255,.15); }
  .card:hover, .card:focus-visible { transform: translateY(-6px) scale(1.03);
    box-shadow: 0 0 12px var(--c), 0 0 32px var(--c), 0 0 64px color-mix(in srgb, var(--c) 60%, transparent); outline: none; }
  .num { align-self: flex-end; font-weight: 700; opacity: .75; font-size: .85rem; position: relative; }
  .art { position: relative; width: 130px; height: 130px; }
  .art::before { content: ''; position: absolute; inset: 14px; border-radius: 50%; background: linear-gradient(90deg, rgba(255,255,255,.12) 25%, rgba(255,255,255,.3) 50%, rgba(255,255,255,.12) 75%); background-size: 200% 100%; animation: sh 1.2s infinite linear; transition: opacity .3s; }
  .art.loaded::before { opacity: 0; }
  img { width: 130px; height: 130px; object-fit: contain; filter: drop-shadow(0 6px 8px rgba(0,0,0,.35)); position: relative; opacity: 0; transform: scale(.9); transition: transform .25s, opacity .35s; }
  .loaded img { opacity: 1; transform: none; }
  @keyframes sh { to { background-position: -200% 0; } }
  .card:hover .loaded img { transform: scale(1.1) rotate(-3deg); }
  h3 { margin: .5rem 0; text-transform: capitalize; text-shadow: 0 1px 3px rgba(0,0,0,.35); position: relative; }
  .types { display: flex; gap: .4rem; position: relative; }
  .types span { background: rgba(0,0,0,.25); padding: .15rem .6rem; border-radius: 99px; font-size: .75rem; }
</style>
