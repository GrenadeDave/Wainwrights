/* Short messages at the bottom, read out by screen readers. */
export function createToast(root, onUndo) {
  const box = root.querySelector('[data-toast]'), text = box.querySelector('span'), undo = box.querySelector('button');
  let timer = 0;
  undo.addEventListener('click', () => { box.classList.remove('is-on'); onUndo(); });
  return (message, { undo: offer = false } = {}) => {
    text.textContent = message;
    undo.hidden = !offer;
    box.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => box.classList.remove('is-on'), offer ? 7000 : 3500);
  };
}
