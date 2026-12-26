// Keyboard and mouse input, camera drag orbit and map toggle for Tideglass.
export function createInput(canvas, player, hud, actions) {
  const keys = {};
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'KeyV') actions.toggleMount();
    if (e.code === 'KeyM') hud.toggleMap();
    if (e.code === 'KeyE') actions.interact();
    if (e.code === 'KeyR') actions.reset();
    if (e.code === 'KeyT') actions.cycleTime();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    dragging = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    player.state.cameraYaw -= dx * 0.006;
    player.state.cameraPitch = Math.max(0.05, Math.min(0.85, player.state.cameraPitch + dy * 0.004));
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    player.state.cameraPitch = Math.max(0.05, Math.min(0.85, player.state.cameraPitch + e.deltaY * 0.0005));
  }, { passive: false });
  return { keys };
}
