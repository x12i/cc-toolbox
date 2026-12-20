document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const block = button.parentElement.querySelector('pre');
    if (!block) return;
    try {
      await navigator.clipboard.writeText(block.innerText);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1200);
    } catch (err) {
      button.textContent = 'Select';
    }
  });
});
