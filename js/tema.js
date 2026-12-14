// Roda antes do CSS para a página já abrir no tema certo.
(() => {
  const raiz = document.documentElement, CHAVE = 'fast-post:tema', sistema = matchMedia('(prefers-color-scheme: dark)');
  const salvo = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const aplicar = () => {
    raiz.dataset.tema = salvo() || (sistema.matches ? 'escuro' : 'claro');
    document.querySelector('meta[name=theme-color]').content = raiz.dataset.tema === 'escuro' ? '#141b22' : '#ffffff';
  };
  window.trocarTema = () => {
    const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    try { localStorage.setItem(CHAVE, novo); aplicar(); } catch { raiz.dataset.tema = novo; }
  };
  sistema.addEventListener('change', aplicar);
  aplicar();
})();
