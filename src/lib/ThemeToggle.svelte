<script>
  import { onMount } from 'svelte';
  let theme = $state('dark');

  onMount(() => (theme = document.documentElement.dataset.theme ?? 'dark'));

  let btn;

  function apply(next) {
    theme = next;
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  }

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    if (reduce) return apply(next);

    // Círculo que se expande a partir do botão (View Transitions API)
    if (document.startViewTransition) {
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => apply(next));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
      return;
    }

    // Fallback: transição suave de cores
    root.classList.add('theme-fade');
    apply(next);
    setTimeout(() => root.classList.remove('theme-fade'), 450);
  }
</script>

<button class="tt" type="button" bind:this={btn} onclick={toggle} aria-label={theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}>
  {#if theme === 'dark'}
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
  {:else}
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>
  {/if}
</button>

<style>
  .tt { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--surface); color: var(--muted); border: 1px solid var(--border); cursor: pointer; transition: .2s; }
  .tt svg { animation: spin-in .5s ease-out; }
  @keyframes spin-in { from { transform: rotate(-90deg) scale(.5); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .tt svg { animation: none; } }
  .tt:hover { border-color: var(--accent); color: var(--text); }
</style>
