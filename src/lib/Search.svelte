<script>
  import { goto } from '$app/navigation';
  import { listAllNames, artwork } from './api.js';

  let { open = $bindable(false) } = $props();

  let dialog = $state();
  let input = $state();
  let query = $state('');
  let active = $state(0);
  let all = $state([]);
  let loadError = $state(false);

  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const pad = (n) => String(n).padStart(4, '0');

  const results = $derived.by(() => {
    const q = norm(query).replace(/^#/, '');
    if (!q) return all.slice(0, 8);
    const starts = [], contains = [];
    for (const p of all) {
      const n = p.name.replace(/-/g, ' ');
      if (String(p.id) === q || pad(p.id) === q) starts.unshift(p);
      else if (n.startsWith(q) || p.name.startsWith(q)) starts.push(p);
      else if (n.includes(q) || String(p.id).startsWith(q)) contains.push(p);
    }
    return [...starts, ...contains].slice(0, 30);
  });

  $effect(() => { results; active = 0; });

  $effect(() => {
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      query = '';
      if (!all.length) listAllNames().then((l) => (all = l)).catch(() => (loadError = true));
    }
  });

  function onclose() { open = false; }

  function choose(p) {
    if (!p) return;
    dialog.close();
    goto(`/pokemon/${p.id}`);
  }

  function onkeydown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, results.length - 1); scroll(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); scroll(); }
    else if (e.key === 'Home' && results.length) { e.preventDefault(); active = 0; scroll(); }
    else if (e.key === 'End' && results.length) { e.preventDefault(); active = results.length - 1; scroll(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
  }
  function scroll() {
    queueMicrotask(() => document.getElementById(`opt-${active}`)?.scrollIntoView({ block: 'nearest' }));
  }
  function backdrop(e) { if (e.target === dialog) dialog.close(); }

  const status = $derived(
    loadError ? 'Não foi possível carregar a lista de Pokémon.'
    : !all.length ? 'Carregando lista de Pokémon…'
    : results.length === 0 ? 'Nenhum Pokémon encontrado.'
    : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}. Use as setas para navegar e Enter para abrir.`
  );
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dialog} {onclose} onclick={backdrop} aria-labelledby="search-title">
  <div class="box">
    <h2 id="search-title" class="sr">Buscar Pokémon</h2>
    <div class="field">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <input
        bind:this={input}
        bind:value={query}
        {onkeydown}
        type="text"
        role="combobox"
        aria-label="Nome ou número do Pokémon"
        aria-expanded="true"
        aria-controls="search-list"
        aria-autocomplete="list"
        aria-activedescendant={results.length ? `opt-${active}` : undefined}
        placeholder="Buscar por nome ou número…"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
      <kbd aria-hidden="true">Esc</kbd>
    </div>

    <ul id="search-list" role="listbox" aria-label="Resultados">
      {#each results as p, i (p.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <li id="opt-{i}" role="option" aria-selected={i === active} class:active={i === active}
            onclick={() => choose(p)} onmousemove={() => (active = i)}>
          <img src={artwork(p.id, 80)} alt="" width="40" height="40" loading="lazy" />
          <span class="name">{p.name.replace(/-/g, ' ')}</span>
          <span class="num">#{pad(p.id)}</span>
        </li>
      {/each}
    </ul>
    {#if !results.length && all.length}<p class="empty">Nenhum Pokémon encontrado para “{query}”.</p>{/if}

    <p class="sr" role="status" aria-live="polite">{status}</p>
    <footer aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> fechar</span></footer>
  </div>
</dialog>

<style>
  dialog { border: 0; padding: 0; background: transparent; color: var(--text); width: min(560px, calc(100vw - 2rem)); margin: 12vh auto auto; overflow: visible; }
  dialog::backdrop { background: rgba(5,6,12,.7); backdrop-filter: blur(4px); }
  dialog[open] { animation: pop .15s ease-out; }
  @keyframes pop { from { opacity: 0; transform: translateY(-8px) scale(.98); } }
  @media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
  .box { background: var(--surface); border: 1px solid var(--border-strong); border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,.6); overflow: hidden; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .field { display: flex; align-items: center; gap: .7rem; padding: .9rem 1.1rem; border-bottom: 1px solid var(--border); color: var(--muted); }
  input { flex: 1; background: none; border: 0; color: var(--text); font: inherit; font-size: 1.1rem; outline: none; min-width: 0; }
  .field:focus-within { box-shadow: inset 0 -2px 0 var(--accent); }
  kbd { background: var(--surface2); border-radius: 5px; padding: .05rem .4rem; font-size: .75rem; color: var(--muted); font-family: inherit; }
  ul { list-style: none; margin: 0; padding: .4rem; max-height: 50vh; overflow-y: auto; }
  li { display: flex; align-items: center; gap: .8rem; padding: .4rem .7rem; border-radius: 12px; cursor: pointer; border: 2px solid transparent; }
  li.active { background: var(--surface-active); border-color: var(--accent); }
  li img { object-fit: contain; flex: none; }
  .name { flex: 1; text-transform: capitalize; font-weight: 600; }
  .num { opacity: .55; font-size: .85rem; }
  .empty { padding: 1.5rem; text-align: center; opacity: .7; margin: 0; }
  footer { display: flex; gap: 1rem; padding: .6rem 1.1rem; border-top: 1px solid var(--border); font-size: .75rem; opacity: .65; }
  footer kbd { margin-right: .2rem; }
</style>
