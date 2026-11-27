// Gobble Run — keyboard and mouse input.
// One job: turn keys and clicks into the intents the world reads each step:
// jump, slide, sprint, ease off, pause, mute, and "confirm" on menus.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickQueued = false;
  let clickX = 0;
  let clickY = 0;

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    clickQueued = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    get jumpHeld() {
      return keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space');
    },
    get slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    get sprintHeld() {
      return keys.has('ArrowRight') || keys.has('KeyD');
    },
    get easeHeld() {
      return keys.has('ArrowLeft') || keys.has('KeyA');
    },
    /** True once for each fresh key press or click, then consumed. */
    consumeConfirm() {
      const hit =
        pressed.has('Space') ||
        pressed.has('Enter') ||
        pressed.has('ArrowUp') ||
        pressed.has('KeyW') ||
        clickQueued;
      if (hit) {
        pressed.clear();
        clickQueued = false;
      }
      return hit;
    },
    consumePause() {
      const hit = pressed.has('KeyP') || pressed.has('Escape');
      if (hit) pressed.delete('KeyP');
      if (hit) pressed.delete('Escape');
      return hit;
    },
    consumeMute() {
      const hit = pressed.has('KeyM');
      if (hit) pressed.delete('KeyM');
      return hit;
    },
    /** The latest click position, for buttons. */
    consumeClick() {
      if (!clickQueued) return null;
      clickQueued = false;
      return { x: clickX, y: clickY };
    },
    /** End-of-frame housekeeping: fresh presses live one frame. */
    endFrame() {
      pressed.clear();
      clickQueued = false;
    },
  };
}
