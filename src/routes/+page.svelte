<script>
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { REGIONS } from '$lib/types.js';
  import { listPage, totalPages, PAGE_SIZE, preloadImages } from '$lib/api.js';
  import PokemonCard from '$lib/PokemonCard.svelte';
  import Dropdown from '$lib/Dropdown.svelte';
  import SkeletonCard from '$lib/SkeletonCard.svelte';

  const region = $derived(REGIONS.find((r) => r.id === page.url.searchParams.get('regiao')) ?? REGIONS[0]);
  const pageNum = $derived(Math.max(0, Number(page.url.searchParams.get('pagina') ?? 1) - 1));
  const pages = $derived(totalPages(region));

  let items = $state([]);
  let loading = $state(true);
  let error = $state('');

  $effect(() => {
    const r = region, p = pageNum;
    loading = true;
    error = '';
    let alive = true;
    listPage(r, p)
      .then((d) => {
        if (!alive) return;
        items = d; loading = false;
        sessionStorage.setItem('list-url', location.pathname + location.search);
        if (p + 1 < totalPages(r)) listPage(r, p + 1).then((n) => preloadImages(n.map((x) => x.id))).catch(() => {});
      })
      .catch((e) => alive && ((error = e.message), (loading = false)));
    return () => (alive = false);
  });

  function go(regiao, pagina) {
    const q = new URLSearchParams();
    if (regiao !== 'all') q.set('regiao', regiao);
    if (pagina > 1) q.set('pagina', pagina);
    goto('/?' + q, { reset: false }).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const visiblePages = $derived.by(() => {
    const cur = pageNum + 1, out = [];
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - cur) <= 2) out.push(i);
    return out;
  });
</script>

<div class="filter">
  <Dropdown
    id="regiao"
    label="Região"
    options={REGIONS.map((r) => ({ value: r.id, label: r.name, hint: r.id === 'all' ? '#1–#1025' : `#${r.start}–#${r.end}` }))}
    value={region.id}
    onchange={(v) => go(v, 1)}
  />
</div>

{#if error}
  <p class="err">Falha ao carregar: {error} <button onclick={() => go(region.id, pageNum + 1)}>Tentar de novo</button></p>
{/if}

<div class="grid">
  {#if loading}
    {#each Array(PAGE_SIZE) as _}<SkeletonCard />{/each}
  {:else}
    {#each items as p (p.id)}<PokemonCard pokemon={p} />{/each}
  {/if}
</div>

<nav class="pager">
  <button disabled={pageNum === 0} onclick={() => go(region.id, pageNum)}>‹</button>
  {#each visiblePages as n, i}
    {#if i > 0 && n - visiblePages[i - 1] > 1}<span>…</span>{/if}
    <button class:active={n === pageNum + 1} onclick={() => go(region.id, n)}>{n}</button>
  {/each}
  <button disabled={pageNum + 1 >= pages} onclick={() => go(region.id, pageNum + 2)}>›</button>
</nav>

<style>
  .filter { display: flex; flex-wrap: wrap; align-items: center; gap: .8rem 1.2rem; margin-bottom: .5rem; }
  .filter { z-index: 5; position: relative; }
  button { background: var(--surface); color: var(--text); border: 1px solid var(--border); padding: .5rem 1rem; border-radius: 99px; cursor: pointer; font: inherit; transition: .2s; }
  button:hover:not(:disabled) { border-color: var(--accent); }
  button.active { background: var(--accent); border-color: var(--accent); color: #fff; }
  button:disabled { opacity: .35; cursor: default; }
  .err { color: var(--accent-soft); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.2rem; margin: 1.2rem 0; }
  .pager { display: flex; justify-content: center; gap: .4rem; flex-wrap: wrap; align-items: center; padding: 1rem 0 2rem; }
</style>
