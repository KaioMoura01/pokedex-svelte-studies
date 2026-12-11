<div class="sk">
  <div class="l a"></div><div class="img"></div><div class="l b"></div><div class="l c"></div>
</div>

<style>
  .sk { display: flex; flex-direction: column; align-items: center; gap: .7rem; padding: 1rem; border-radius: 20px; background: var(--surface); height: 250px; }
  .l, .img { background: linear-gradient(90deg, var(--surface2) 25%, var(--surface-hi) 50%, var(--surface2) 75%); background-size: 200% 100%; animation: sh 1.3s infinite linear; border-radius: 8px; }
  .a { width: 40px; height: 12px; align-self: flex-end; }
  .img { width: 120px; height: 120px; border-radius: 50%; }
  .b { width: 100px; height: 18px; }
  .c { width: 70px; height: 14px; border-radius: 99px; }
  @keyframes sh { to { background-position: -200% 0; } }
</style>
