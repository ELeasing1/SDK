(() => {
  const button = document.getElementById('copy-request');
  const sample = document.getElementById('letter-sample');
  const status = document.getElementById('copy-status');
  if (!button || !sample || !status) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(sample.textContent.trim());
      status.textContent = 'Текст письма скопирован.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(sample);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Текст выделен. Выберите «Копировать» в меню браузера.';
    }
  });
})();
