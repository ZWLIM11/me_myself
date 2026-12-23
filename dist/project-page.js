(() => {
  const button = document.querySelector('#share-project');
  const status = document.querySelector('#share-status');
  const fallback = document.querySelector('#share-fallback');
  const field = fallback.querySelector('input');
  field.addEventListener('focus', () => field.select());
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(field.value);
      fallback.hidden = true;
      status.textContent = 'Project link copied.';
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    } catch {
      fallback.hidden = false;
      status.textContent = 'Copy the selected link below.';
      field.focus();
      field.select();
    }
  });
})();
