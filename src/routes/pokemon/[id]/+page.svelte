<script>
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { getPokemon, getSpecies, artwork, artworkOriginal, flavorEntries, translate, genus, preloadImages, getEvolutionTree, getMove, groupMoves } from '$lib/api.js';
  import { typeColor, TYPES } from '$lib/types.js';

  const MAX = 1025;
  const id = $derived(Number(page.params.id));

  let p = $state(null);
  let species = $state(null);
  let entries = $state([]);
  let idx = $state(0);
  let translated = $state('');
  let trState = $state('idle'); // idle | loading | ok | error
  let showOriginal = $state(false);
  let prev = $state(null);
  let next = $state(null);
  let error = $state('');
  let imgLoaded = $state(false);
  let backHref = $state('/');
  let evo = $state(null);
  let genusPt = $state('');
  let tab = $state('level-up');
  let showAll = $state(false);
  let moveInfo = $state({}); // url -> detalhes
  const TABS = [['level-up', 'Por nível'], ['machine', 'TM / TR'], ['egg', 'Ovo'], ['tutor', 'Tutor']];
  const CAT = { physical: 'Físico', special: 'Especial', status: 'Status' };
  const LIMIT = 30;
  const groups = $derived(p ? groupMoves(p) : null);
  const shown = $derived.by(() => {
    const list = groups?.[tab] ?? [];
    return showAll ? list : list.slice(0, LIMIT);
  });

  // carrega detalhes (tipo, poder, precisão) dos golpes visíveis
  $effect(() => {
    const list = shown;
    let alive = true;
    list.filter((m) => !moveInfo[m.url]).forEach((m) =>
      getMove(m.url).then((d) => alive && (moveInfo[m.url] = { type: d.type.name, power: d.power, acc: d.accuracy, cat: d.damage_class.name })).catch(() => {})
    );
    return () => (alive = false);
  });

  $effect(() => {
    const cur = id;
    p = null; species = null; entries = []; idx = 0; translated = ''; trState = 'idle';
    showOriginal = false; evo = null; genusPt = ''; tab = 'level-up'; showAll = false; error = ''; imgLoaded = false; prev = null; next = null;
    backHref = sessionStorage.getItem('list-url') ?? '/';
    let alive = true;

    getPokemon(cur).then((d) => alive && (p = d)).catch((e) => alive && (error = e.message));
    getSpecies(cur).then((s) => {
      if (!alive) return;
      species = s;
      entries = flavorEntries(s);
      idx = Math.max(0, entries.length - 1); // entrada mais recente
      const g = genus(s);
      if (g) translate(g).then((t) => alive && (genusPt = t)).catch(() => alive && (genusPt = g));
      getEvolutionTree(s).then((t) => alive && (evo = t)).catch(() => {});
    }).catch(() => {});
    if (cur > 1) getPokemon(cur - 1).then((d) => alive && (prev = d)).catch(() => {});
    if (cur < MAX) getPokemon(cur + 1).then((d) => alive && (next = d)).catch(() => {});
    preloadImages([cur - 1, cur + 1].filter((n) => n >= 1 && n <= MAX), 600);
    return () => (alive = false);
  });

  // traduz a entrada atual
  $effect(() => {
    const text = entries[idx];
    if (!text) return;
    translated = '';
    trState = 'loading';
    let alive = true;
    translate(text)
      .then((t) => alive && ((translated = t), (trState = 'ok')))
      .catch(() => alive && (trState = 'error'));
    return () => (alive = false);
  });

  const color = $derived(p ? typeColor(p.types[0].type.name) : '#444');
  const color2 = $derived(p ? typeColor((p.types[1] ?? p.types[0]).type.name) : '#444');
  const STAT = { hp: 'HP', attack: 'Ataque', defense: 'Defesa', 'special-attack': 'Atq. Esp.', 'special-defense': 'Def. Esp.', speed: 'Velocidade' };
  const total = $derived(p ? p.stats.reduce((a, s) => a + s.base_stat, 0) : 0);

  function go(n) { if (n >= 1 && n <= MAX) goto(`/pokemon/${n}`, { reset: false }); }
  function onkey(e) {
    if (e.target.closest?.('input,textarea,select')) return;
    if (e.key === 'ArrowLeft') go(id - 1);
    else if (e.key === 'ArrowRight') go(id + 1);
    else if (e.key === 'Escape') goto(backHref);
  }
  const pad = (n) => String(n).padStart(4, '0');
</script>

<svelte:window onkeydown={onkey} />


{#snippet arrow(label)}
  <div class="conn" aria-hidden={label ? undefined : 'true'}>
    {#if label}<span class="chip">{label}</span>{/if}
    <svg class="arr" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 14h78" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M70 3l22 11-22 11z" fill="currentColor"/>
    </svg>
  </div>
{/snippet}

{#snippet card(n)}
  <a class="evocard" class:current={n.id === id} href="/pokemon/{n.id}" data-sveltekit-reset="false" aria-current={n.id === id ? 'page' : undefined}>
    <img src={artwork(n.id, 220)} alt="" loading="lazy" />
    <small>#{pad(n.id)}</small>
    <b>{n.name}</b>
  </a>
{/snippet}

{#snippet evoNode(n)}
  {#if n.next.length > 3 && n.next.every((c) => !c.next.length)}
    <!-- muitas ramificações (ex.: Eevee): raiz + grade, com a condição em cada card -->
    <div class="evobranch wide">
      {@render card(n)}
      {@render arrow('')}
      <ul class="evogrid" aria-label="Evoluções de {n.name}">
        {#each n.next as c}
          <li>
            <span class="chip top">{c.how || 'Evolui'}</span>
            {@render card(c)}
          </li>
        {/each}
      </ul>
    </div>
  {:else}
    <div class="evobranch">
      {@render card(n)}
      {#if n.next.length}
        <div class="evokids">
          {#each n.next as c}
            <div class="evostep">
              {@render arrow(c.how)}
              {@render evoNode(c)}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
{/snippet}

<div class="topbar">
  <a class="back" href={backHref}>← Voltar à lista</a>
  <span class="hint">Use as teclas <kbd>←</kbd> <kbd>→</kbd> para navegar</span>
</div>

{#if error}
  <p>Pokémon não encontrado ({error}).</p>
{:else}
  <div class="layout">
    <!-- setas laterais grandes -->
    {#if id > 1}
      <a class="side left" href="/pokemon/{id - 1}" aria-label="Anterior" data-sveltekit-reset="false">
        <span class="arrow">‹</span>
        {#if prev}<span class="mini"><small>#{pad(prev.id)}</small>{prev.name}</span>{/if}
      </a>
    {/if}
    {#if id < MAX}
      <a class="side right" href="/pokemon/{id + 1}" aria-label="Próximo" data-sveltekit-reset="false">
        {#if next}<span class="mini"><small>#{pad(next.id)}</small>{next.name}</span>{/if}
        <span class="arrow">›</span>
      </a>
    {/if}

    <section class="hero" class:skel={!p} style="--c:{color}; --c2:{color2}">
      {#if p}
        <span class="num">#{pad(p.id)}</span>
        <div class="art" class:loaded={imgLoaded}>
          {#key p.id}
            <img src={artwork(p.id, 600)} alt={p.name} onload={() => (imgLoaded = true)}
              onerror={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = 1; e.currentTarget.src = artworkOriginal(p.id); } }} />
          {/key}
        </div>
        <h1>{p.name}</h1>
        {#if species}<div class="genus">{genusPt || '\u00a0'}</div>{/if}
        <div class="types">
          {#each p.types as t}<span>{TYPES[t.type.name]?.pt ?? t.type.name}</span>{/each}
        </div>
      {/if}
    </section>

    <div class="right">
      <section class="panel">
        <div class="head">
          <h2>Entrada da Pokédex</h2>
          {#if entries.length > 1}
            <div class="ctrl">
              <button onclick={() => (idx = (idx + entries.length - 1) % entries.length)} aria-label="Entrada anterior">‹</button>
              <span>{idx + 1}/{entries.length}</span>
              <button onclick={() => (idx = (idx + 1) % entries.length)} aria-label="Próxima entrada">›</button>
            </div>
          {/if}
        </div>
        {#if !entries.length}
          <div class="line"></div><div class="line short"></div>
        {:else if trState === 'loading'}
          <div class="line"></div><div class="line"></div><div class="line short"></div>
        {:else}
          <p class="entry">{trState === 'ok' && !showOriginal ? translated : entries[idx]}</p>
          <div class="entryfoot">
            {#if trState === 'ok'}
              <button class="link" onclick={() => (showOriginal = !showOriginal)}>{showOriginal ? 'Ver tradução (PT-BR)' : 'Ver original (EN)'}</button>
              <small>{showOriginal ? 'Original em inglês' : 'Tradução automática'}</small>
            {:else}
              <small>Não foi possível traduzir agora — exibindo o original em inglês.</small>
            {/if}
          </div>
        {/if}
      </section>

      <section class="panel">
        {#if p}
          <div class="meta">
            <div><small>Altura</small><b>{p.height / 10} m</b></div>
            <div><small>Peso</small><b>{p.weight / 10} kg</b></div>
            <div><small>Habilidades</small><b>{p.abilities.map((a) => a.ability.name.replace('-', ' ')).join(', ')}</b></div>
          </div>
          <h2>Status base <em class="tot">total {total}</em></h2>
          {#each p.stats as s}
            <div class="stat">
              <span>{STAT[s.stat.name] ?? s.stat.name}</span><em>{s.base_stat}</em>
              <div class="bar"><i style="width:{Math.min(100, (s.base_stat / 180) * 100)}%; background:linear-gradient(90deg,{color},{color2})"></i></div>
            </div>
          {/each}
        {:else}
          <div class="line"></div><div class="line"></div><div class="line short"></div>
        {/if}
      </section>
    </div>
  </div>

  <section class="panel evo" style="--c:{color}">
    <h2>Linha evolutiva</h2>
    {#if !evo}
      <div class="line"></div>
    {:else if !evo.next.length}
      <p class="none">Este Pokémon não evolui.</p>
    {:else}
      <div class="evotree">{@render evoNode(evo)}</div>
    {/if}
  </section>

  <section class="panel moves" style="--c:{color}">
    <div class="head">
      <h2>Golpes <em class="tot">{groups ? groups[tab].length : ''} {groups ? (groups[tab].length === 1 ? 'golpe' : 'golpes') : ''}</em></h2>
      <div class="tabs">
        {#each TABS as [k, label]}
          <button class:on={tab === k} onclick={() => { tab = k; showAll = false; }}>{label}{groups ? ` (${groups[k].length})` : ''}</button>
        {/each}
      </div>
    </div>
    {#if !groups}
      <div class="line"></div><div class="line"></div>
    {:else if !groups[tab].length}
      <p class="none">Nenhum golpe nesta categoria.</p>
    {:else}
      <div class="movehead"><span>Golpe</span><span>Tipo</span><span>Categoria</span><span>Poder</span><span>Prec.</span></div>
      {#each shown as m (m.name)}
        {@const i = moveInfo[m.url]}
        <div class="move">
          <span class="mname">{#if tab === 'level-up'}<em>{m.level > 0 ? 'Nv. ' + m.level : '—'}</em>{/if}{m.name.replace(/-/g, ' ')}</span>
          {#if i}
            <span><b class="tchip" style="background:{typeColor(i.type)}">{TYPES[i.type]?.pt ?? i.type}</b></span>
            <span class="muted">{CAT[i.cat] ?? i.cat}</span>
            <span>{i.power ?? '—'}</span>
            <span>{i.acc ?? '—'}</span>
          {:else}
            <span class="sk"></span><span class="sk"></span><span class="sk s"></span><span class="sk s"></span>
          {/if}
        </div>
      {/each}
      {#if groups[tab].length > LIMIT}
        <button class="more" onclick={() => (showAll = !showAll)}>{showAll ? 'Mostrar menos' : `Mostrar todos (${groups[tab].length})`}</button>
      {/if}
    {/if}
  </section>

  <!-- navegação inferior para telas pequenas -->
  <nav class="bottomnav">
    {#if id > 1}<a href="/pokemon/{id - 1}" data-sveltekit-reset="false">‹ {prev?.name ?? '#' + (id - 1)}</a>{:else}<span></span>{/if}
    {#if id < MAX}<a href="/pokemon/{id + 1}" data-sveltekit-reset="false">{next?.name ?? '#' + (id + 1)} ›</a>{/if}
  </nav>
{/if}

<style>
  .topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: .5rem; }
  .back { color: var(--text); text-decoration: none; background: var(--surface); padding: .5rem 1rem; border-radius: 99px; }
  .back:hover { color: #fff; background: var(--accent); }
  .hint { opacity: .5; font-size: .8rem; }
  kbd { background: var(--surface2); border-radius: 4px; padding: 0 .35rem; }

  .layout { position: relative; display: grid; grid-template-columns: minmax(300px, 5fr) 6fr; gap: 1.5rem; align-items: start; margin: 1rem 0; }
  .hero { position: sticky; top: 76px; padding: 2rem 1.5rem; border-radius: 28px; text-align: center; color: #fff; min-height: 460px;
    background: linear-gradient(145deg, var(--c), color-mix(in srgb, var(--c2) 70%, #000 15%)); box-shadow: 0 0 50px color-mix(in srgb, var(--c) 45%, transparent); }
  .hero.skel { background: var(--surface); box-shadow: none; animation: pulse 1.2s infinite alternate; }
  @keyframes pulse { to { opacity: .5; } }
  .num { position: absolute; right: 1.5rem; top: 1rem; font-weight: 800; font-size: 1.3rem; opacity: .7; }
  .art { width: min(320px, 90%); aspect-ratio: 1; margin: 0 auto; position: relative; }
  .art::before { content: ''; position: absolute; inset: 15%; border-radius: 50%; background: rgba(255,255,255,.2); animation: pulse 1s infinite alternate; transition: opacity .3s; }
  .art.loaded::before { opacity: 0; }
  .art img { position: relative; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 12px 16px rgba(0,0,0,.4)); opacity: 0; transform: scale(.92); transition: .4s; }
  .art.loaded img { opacity: 1; transform: none; }
  h1 { margin: .4rem 0 .1rem; text-transform: capitalize; font-size: 2.4rem; text-shadow: 0 2px 6px rgba(0,0,0,.3); }
  .genus { opacity: .85; margin-bottom: .7rem; }
  .types { display: flex; gap: .5rem; justify-content: center; }
  .types span { padding: .25rem 1rem; border-radius: 99px; font-weight: 600; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 2px rgba(255,255,255,.35); }

  .right { display: flex; flex-direction: column; gap: 1.2rem; }
  .panel { background: var(--surface); border-radius: 24px; padding: 1.4rem 1.5rem; }
  .head { display: flex; justify-content: space-between; align-items: center; }
  h2 { margin: 0 0 .6rem; font-size: 1.1rem; }
  .tot { font-style: normal; font-weight: 400; opacity: .55; font-size: .85rem; margin-left: .4rem; }
  .ctrl { display: flex; align-items: center; gap: .4rem; font-size: .85rem; opacity: .9; }
  .ctrl button { width: 28px; height: 28px; border-radius: 50%; border: 0; background: var(--surface2); color: var(--text); cursor: pointer; }
  .ctrl button:hover { color: #fff; background: var(--accent); }
  .entry { font-size: 1.05rem; line-height: 1.6; margin: .3rem 0 .6rem; }
  .entryfoot { display: flex; justify-content: space-between; align-items: center; gap: 1rem; opacity: .85; }
  .entryfoot small { opacity: .6; }
  .link { background: none; border: 0; color: var(--accent-soft); cursor: pointer; padding: 0; font: inherit; text-decoration: underline; }
  .line { height: 14px; border-radius: 6px; margin: .6rem 0; background: linear-gradient(90deg, var(--surface2) 25%, var(--surface-hi) 50%, var(--surface2) 75%); background-size: 200% 100%; animation: sh 1.3s infinite linear; }
  .line.short { width: 60%; }
  @keyframes sh { to { background-position: -200% 0; } }

  .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
  .meta small { display: block; opacity: .55; } .meta b { text-transform: capitalize; }
  .stat { display: grid; grid-template-columns: 100px 40px 1fr; align-items: center; gap: .5rem; margin: .5rem 0; }
  .stat em { font-style: normal; font-weight: 700; }
  .bar { background: var(--surface2); border-radius: 99px; height: 10px; overflow: hidden; }
  .bar i { display: block; height: 100%; border-radius: 99px; animation: grow .8s ease-out; transform-origin: left; }
  @keyframes grow { from { transform: scaleX(0); } }

  .evo { margin-bottom: 1.5rem; overflow-x: auto; }
  .none { opacity: .6; margin: 0; }
  .evotree { display: flex; justify-content: center; min-width: min-content; padding: .5rem 0; }
  .evobranch { display: flex; align-items: center; }
  .evokids { display: flex; flex-direction: column; gap: 1rem; }
  .evostep { display: flex; align-items: center; }

  /* seta grande + condição */
  .conn { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .35rem; flex: none; width: 150px; padding: 0 .5rem; color: var(--c); }
  .arr { width: 96px; height: 28px; }
  .chip { display: inline-block; max-width: 140px; text-align: center; font-size: .78rem; font-weight: 600; line-height: 1.25; padding: .25rem .7rem; border-radius: 99px;
    background: color-mix(in srgb, var(--c) 18%, var(--surface2)); color: var(--text); border: 1px solid color-mix(in srgb, var(--c) 55%, transparent); }

  .evocard { display: flex; flex-direction: column; align-items: center; flex: none; width: 140px; padding: .7rem; border-radius: 18px; color: var(--text); text-decoration: none; background: var(--surface3); border: 2px solid transparent; transition: .2s; }
  .evocard:hover { transform: translateY(-4px); border-color: var(--c); box-shadow: 0 0 18px color-mix(in srgb, var(--c) 60%, transparent); }
  .evocard.current { border-color: var(--c); background: color-mix(in srgb, var(--c) 18%, var(--surface3)); }
  .evocard img { width: 104px; height: 104px; object-fit: contain; }
  .evocard small { opacity: .55; } .evocard b { text-transform: capitalize; font-size: .95rem; }

  /* ramificação larga: grade */
  .wide { gap: 0; }
  .evogrid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 140px); gap: .9rem 1rem; }
  .evogrid li { display: flex; flex-direction: column; align-items: center; gap: .4rem; }
  .chip.top { max-width: 140px; height: 2.9rem; display: grid; place-items: center; align-content: center; box-sizing: border-box; }

  @media (max-width: 1100px) { .evogrid { grid-template-columns: repeat(3, 140px); } }
  @media (max-width: 860px) {
    .evotree { justify-content: flex-start; }
    .wide { flex-direction: column; }
    .wide .conn { width: auto; padding: .6rem 0; }
    .wide .arr { transform: rotate(90deg); }
    .evogrid { grid-template-columns: repeat(2, 140px); justify-content: center; }
  }

  .moves { margin-bottom: 1.5rem; }
  .tabs { display: flex; gap: .4rem; flex-wrap: wrap; }
  .tabs button { background: var(--surface2); color: var(--text); border: 0; padding: .35rem .8rem; border-radius: 99px; cursor: pointer; font: inherit; font-size: .85rem; }
  .tabs button.on { background: var(--c); color: #111; font-weight: 700; }
  .movehead, .move { display: grid; grid-template-columns: minmax(150px, 3fr) 100px 90px 60px 60px; gap: .5rem; align-items: center; padding: .4rem .5rem; }
  .movehead { font-size: .75rem; opacity: .5; text-transform: uppercase; letter-spacing: .05em; margin-top: .6rem; }
  .move { border-radius: 10px; font-size: .92rem; }
  .move:nth-child(even) { background: var(--row-alt); }
  .move:hover { background: var(--row-hover); }
  .mname { text-transform: capitalize; font-weight: 600; }
  .mname em { font-style: normal; display: inline-block; min-width: 3.2rem; opacity: .55; font-weight: 400; font-size: .8rem; }
  .tchip { display: inline-block; padding: .1rem .6rem; border-radius: 99px; font-size: .75rem; color: #111; }
  .muted { opacity: .7; }
  .sk { height: 14px; border-radius: 6px; background: linear-gradient(90deg, var(--surface2) 25%, var(--surface-hi) 50%, var(--surface2) 75%); background-size: 200% 100%; animation: sh 1.3s infinite linear; }
  .sk.s { width: 30px; }
  .more { display: block; margin: .8rem auto 0; background: var(--surface2); color: var(--text); border: 0; padding: .5rem 1.2rem; border-radius: 99px; cursor: pointer; font: inherit; }
  .more:hover { color: #fff; background: var(--accent); }
  @media (max-width: 640px) {
    .movehead, .move { grid-template-columns: 1fr 80px 50px; }
    .movehead span:nth-child(3), .movehead span:nth-child(5), .move > :nth-child(3), .move > :nth-child(5) { display: none; }
  }

  /* setas laterais fixas na viewport */
  .side { position: fixed; top: 50%; transform: translateY(-50%); z-index: 20; display: flex; flex-direction: row; flex-wrap: nowrap; align-items: center; justify-content: center; gap: .6rem; width: max-content; white-space: nowrap; color: var(--text); text-decoration: none;
    background: var(--float-bg); border: 1px solid var(--border-strong); backdrop-filter: blur(6px); padding: .45rem .9rem; border-radius: 18px; transition: background .2s, border-color .2s; }
  .side:hover { color: #fff; background: var(--accent); border-color: var(--accent); }
  .side.left { left: 12px; } .side.right { right: 12px; }
  .arrow { font-size: 2rem; line-height: 1; flex: none; }
  .mini { display: none; flex-direction: column; text-transform: capitalize; font-weight: 600; font-size: .9rem; }
  .mini small { opacity: .6; font-weight: 400; }
  @media (min-width: 1500px) { .mini { display: flex; } .side.left { text-align: left; } .side.right { text-align: right; } }

  .bottomnav { display: none; justify-content: space-between; gap: .5rem; padding-bottom: 2rem; }
  .bottomnav a { flex: 1; text-align: center; text-transform: capitalize; color: var(--text); text-decoration: none; background: var(--surface); padding: .8rem; border-radius: 99px; }
  .bottomnav a:hover { color: #fff; background: var(--accent); }

  @media (max-width: 1180px) { .side { display: none; } .bottomnav { display: flex; } }
  @media (max-width: 860px) {
    .layout { grid-template-columns: 1fr; }
    .hero { position: relative; top: 0; min-height: 0; }
    .hint { display: none; }
  }
</style>
