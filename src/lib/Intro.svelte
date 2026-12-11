<script>
  import { onMount } from 'svelte';
  import Pokeball from './Pokeball.svelte';

  let visible = $state(false);
  let leaving = $state(false);

  onMount(() => {
    if (sessionStorage.getItem('intro-done')) return;
    visible = true;
    setTimeout(() => (leaving = true), 2400);
    setTimeout(() => {
      visible = false;
      sessionStorage.setItem('intro-done', '1');
    }, 3200);
  });
</script>

{#if visible}
  <div class="intro" class:leaving>
    <div class="stage">
      <div class="ballwrap">
        <div class="flash"></div>
        <div class="drop"><div class="shake"><Pokeball size={140} /></div></div>
      </div>
      <div class="shadow"></div>
      <h1>Pokédex</h1>
    </div>
  </div>
{/if}

<style>
  .intro { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; overflow: hidden;
    background: radial-gradient(circle at center, #2b2d42, #0d0e17); transition: opacity .7s ease, transform .7s ease; }
  .intro.leaving { opacity: 0; transform: scale(1.6); pointer-events: none; }
  .stage { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .ballwrap { position: relative; width: 140px; height: 140px; }
  .drop { animation: drop .9s cubic-bezier(.5, 0, 1, .6) both; }
  .shake { animation: shake 1.1s .9s ease-in-out both; transform-origin: bottom center; }
  .shadow { width: 120px; height: 16px; border-radius: 50%; background: rgba(0,0,0,.55); filter: blur(4px); opacity: 0; animation: fade .9s forwards; }
  .flash { position: absolute; inset: 0; border-radius: 50%; background: #fff; opacity: 0; z-index: 2; animation: flash .5s 2s ease-out forwards; }
  h1 { margin: 1rem 0 0; color: #fff; letter-spacing: .4em; text-transform: uppercase; font-size: 1.4rem; opacity: 0; animation: fade .6s 1.4s forwards; }
  @keyframes drop { 0% { transform: translateY(-80vh); } 70% { transform: translateY(0); } 82% { transform: translateY(-40px); } 100% { transform: translateY(0); } }
  @keyframes shake { 0%, 100% { transform: rotate(0); } 15% { transform: rotate(-20deg); } 30% { transform: rotate(18deg); } 45% { transform: rotate(-14deg); }
    60% { transform: rotate(10deg); } 75% { transform: rotate(-4deg); } }
  @keyframes flash { from { opacity: .9; transform: scale(1); } to { opacity: 0; transform: scale(14); } }
  @keyframes fade { to { opacity: 1; } }
</style>
