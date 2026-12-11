<script>
  let { size = 120, spin = false } = $props();
</script>

<div class="ball" class:spin style="--s:{size}px" aria-hidden="true">
  <div class="top"></div>
  <div class="bottom"></div>
  <div class="band"></div>
  <div class="button"></div>
</div>

<style>
  .ball { position: relative; width: var(--s); height: var(--s); border-radius: 50%; overflow: hidden;
    border: calc(var(--s) * .05) solid #111; background: #fff; box-sizing: border-box; }
  .top { position: absolute; inset: 0 0 50% 0; background: linear-gradient(135deg, #ff5a5a, #d62828); }
  .bottom { position: absolute; inset: 50% 0 0 0; background: linear-gradient(135deg, #fff, #ddd); }
  .band { position: absolute; left: 0; right: 0; top: 50%; height: calc(var(--s) * .08); transform: translateY(-50%); background: #111; }
  .button { position: absolute; top: 50%; left: 50%; width: calc(var(--s) * .26); height: calc(var(--s) * .26);
    transform: translate(-50%, -50%); background: #fff; border: calc(var(--s) * .06) solid #111; border-radius: 50%; box-sizing: border-box; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
