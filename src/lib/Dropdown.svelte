<script>
  let { id, label, options, value, onchange } = $props();

  let open = $state(false);
  let active = $state(0);
  let root = $state();
  let btn = $state();
  let list = $state();
  let typed = '', typedTimer;

  const selectedIndex = $derived(Math.max(0, options.findIndex((o) => o.value === value)));
  const current = $derived(options[selectedIndex]);

  function show() { active = selectedIndex; open = true; scrollActive(); }
  function hide(refocus = true) { open = false; if (refocus) btn?.focus(); }
  function pick(i) { const o = options[i]; hide(); if (o && o.value !== value) onchange?.(o.value); }
  function scrollActive() { queueMicrotask(() => document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' })); }
  function move(i) { active = Math.max(0, Math.min(options.length - 1, i)); scrollActive(); }

  function onkeydown(e) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(active + 1); break;
      case 'ArrowUp': e.preventDefault(); move(active - 1); break;
      case 'Home': e.preventDefault(); move(0); break;
      case 'End': e.preventDefault(); move(options.length - 1); break;
      case 'PageDown': e.preventDefault(); move(active + 5); break;
      case 'PageUp': e.preventDefault(); move(active - 5); break;
      case 'Enter': case ' ': e.preventDefault(); pick(active); break;
      case 'Escape': e.preventDefault(); hide(); break;
      case 'Tab': pick(active); break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          clearTimeout(typedTimer);
          typed += e.key.toLowerCase();
          typedTimer = setTimeout(() => (typed = ''), 600);
          const from = typed.length === 1 ? active + 1 : active;
          const order = [...options.keys()].map((_, k) => (from + k) % options.length);
          const hit = order.find((i) => options[i].label.toLowerCase().startsWith(typed));
          if (hit !== undefined) move(hit);
        }
    }
  }

  function outside(e) { if (open && root && !root.contains(e.target)) hide(false); }
</script>

<svelte:window onpointerdown={outside} />

<div class="dd" bind:this={root}>
  <label for={id}>{label}</label>
  <div class="wrap">
    <button
      {id}
      bind:this={btn}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls="{id}-list"
      aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
      onclick={() => (open ? hide() : show())}
      {onkeydown}
      onblur={() => open && !root.contains(document.activeElement) && hide(false)}
    >
      <span class="val">{current?.label}</span>
      {#if current?.hint}<span class="hint">{current.hint}</span>{/if}
      <svg class="chev" class:up={open} aria-hidden="true" viewBox="0 0 20 20" width="16" height="16"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>

    {#if open}
      <ul id="{id}-list" role="listbox" aria-labelledby={id} bind:this={list}>
        {#each options as o, i (o.value)}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <li id="{id}-opt-{i}" role="option" aria-selected={o.value === value} class:active={i === active} class:sel={o.value === value}
              onpointerdown={(e) => e.preventDefault()} onclick={() => pick(i)} onmousemove={() => (active = i)}>
            <span class="check" aria-hidden="true">{o.value === value ? '✓' : ''}</span>
            <span class="l">{o.label}</span>
            {#if o.hint}<span class="hint">{o.hint}</span>{/if}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .dd { display: flex; align-items: center; gap: .8rem; }
  label { font-weight: 600; }
  .wrap { position: relative; }
  button { display: flex; align-items: center; gap: .6rem; min-width: 230px; background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 99px; padding: .55rem .9rem .55rem 1.1rem; font: inherit; cursor: pointer; text-align: left; transition: border-color .2s, box-shadow .2s; }
  button:hover, button[aria-expanded='true'] { border-color: var(--accent); }
  button[aria-expanded='true'] { box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent); }
  .val { flex: 1; font-weight: 600; }
  .hint { color: var(--muted); font-size: .8rem; }
  .chev { flex: none; color: var(--muted); transition: transform .2s; }
  .chev.up { transform: rotate(180deg); }
  ul { position: absolute; z-index: 40; top: calc(100% + 8px); left: 0; min-width: 100%; width: max-content; max-height: 320px; overflow-y: auto; margin: 0; padding: .35rem; list-style: none;
    background: var(--surface); border: 1px solid var(--border-strong); border-radius: 16px; box-shadow: 0 16px 40px var(--shadow); animation: pop .12s ease-out; }
  @keyframes pop { from { opacity: 0; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { ul, .chev { animation: none; transition: none; } }
  li { display: flex; align-items: center; gap: .6rem; padding: .5rem .7rem; border-radius: 10px; cursor: pointer; }
  li.active { background: var(--surface-active); }
  li.sel .l { font-weight: 700; color: var(--accent-text); }
  .check { width: 1rem; color: var(--accent-text); font-weight: 700; flex: none; }
  .l { flex: 1; }
  @media (max-width: 480px) { .dd { flex-wrap: wrap; } button { min-width: 200px; } }
</style>
