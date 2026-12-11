<script>
  import Intro from '$lib/Intro.svelte';
  import Pokeball from '$lib/Pokeball.svelte';
  import Search from '$lib/Search.svelte';
  import ThemeToggle from '$lib/ThemeToggle.svelte';
  import { onMount } from 'svelte';
  let { children } = $props();
  let searchOpen = $state(false);
  let isMac = $state(false);
  onMount(() => (isMac = /Mac|iPhone|iPad/.test(navigator.platform)));

  function onkey(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchOpen = true;
    }
  }
</script>

<svelte:window onkeydown={onkey} />
<Intro />
<Search bind:open={searchOpen} />
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header>
  <div class="bar">
    <a class="logo" href="/"><Pokeball size={34} /><span>Pokédex <b>v2</b></span></a>
    <button class="searchbtn" onclick={() => (searchOpen = true)} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <span class="lbl">Buscar Pokémon</span>
      <kbd aria-hidden="true">{isMac ? '⌘' : 'Ctrl'} K</kbd>
    </button>
    <ThemeToggle />
  </div>
</header>
<main id="conteudo" tabindex="-1">{@render children()}</main>

<style>
  :global(:root) {
    color-scheme: dark;
    --bg: #12131c; --surface: #1d1f2e; --surface2: #2a2d42; --surface3: #262840; --surface-hi: #3a3e5a; --surface-active: #2a2d46;
    --border: #2d3050; --border-strong: #343760; --text: #eceef8; --muted: #aab; --accent: #ff5a5a; --accent-soft: #ff8a8a; --accent-text: #ff8a8a;
    --header-bg: rgba(18,19,28,.85); --float-bg: rgba(29,31,46,.92); --row-alt: rgba(255,255,255,.03); --row-hover: rgba(255,255,255,.07); --shadow: rgba(0,0,0,.5);
  }
  :global(:root[data-theme='light']) {
    color-scheme: light;
    --bg: #f2f3fa; --surface: #ffffff; --surface2: #e7e9f4; --surface3: #eef0f8; --surface-hi: #f8f9fd; --surface-active: #fde9e9;
    --border: #dcdff0; --border-strong: #c7cbe0; --text: #1b1d2e; --muted: #5b6080; --accent: #e8413f; --accent-soft: #c92f2f; --accent-text: #c92f2f;
    --header-bg: rgba(242,243,250,.85); --float-bg: rgba(255,255,255,.92); --row-alt: rgba(20,24,60,.035); --row-hover: rgba(20,24,60,.07); --shadow: rgba(30,35,80,.2);
  }
  :global(::view-transition-old(root)), :global(::view-transition-new(root)) { animation: none; mix-blend-mode: normal; }
  :global(::view-transition-old(root)) { z-index: 1; }
  :global(::view-transition-new(root)) { z-index: 2; }
  :global(html.theme-fade *), :global(html.theme-fade *::before), :global(html.theme-fade *::after) { transition: background-color .4s ease, border-color .4s ease, color .4s ease, fill .4s ease !important; }
  :global(body) { transition: background-color .25s, color .25s; margin: 0; font-family: system-ui, 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
  :global(*) { box-sizing: border-box; }
  header { position: sticky; top: 0; z-index: 10; background: var(--header-bg); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border-strong); }
  .bar { display: flex; align-items: center; gap: .6rem; max-width: 1200px; margin: auto; padding: .6rem 1.5rem; }
  .logo { display: flex; align-items: center; gap: .7rem; color: var(--text); text-decoration: none; font-size: 1.25rem; font-weight: 700; }
  .searchbtn { margin-left: auto; display: flex; align-items: center; gap: .6rem; background: var(--surface); color: var(--muted); border: 1px solid var(--border); border-radius: 99px; padding: .45rem .5rem .45rem .9rem; font: inherit; font-size: .9rem; cursor: pointer; transition: .2s; }
  .searchbtn:hover { border-color: var(--accent); color: var(--text); }
  .searchbtn kbd { background: var(--surface2); border-radius: 6px; padding: .1rem .5rem; font-size: .75rem; font-family: inherit; }
  @media (max-width: 520px) { .lbl, .searchbtn kbd { display: none; } .searchbtn { padding: .55rem; } }
  :global(:focus-visible) { outline: 3px solid var(--accent-soft); outline-offset: 2px; }
  main:focus { outline: none; }
  .skip { position: absolute; left: -999px; top: .5rem; z-index: 200; background: var(--accent); color: #fff; padding: .5rem 1rem; border-radius: 8px; text-decoration: none; }
  .skip:focus { left: .5rem; }
  b { color: var(--accent); }
  main { max-width: 1200px; margin: auto; padding: 1.5rem; }
</style>
