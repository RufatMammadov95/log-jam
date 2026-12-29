export function createTouchInput({ buttons, isPlaying, onDirection }) {
  const pointers = new Map();

  function syncPressed(button) {
    const held = [...pointers.values()].some((pointer) => pointer.button === button);
    button.classList.toggle("is-pressed", held);
  }

  function release(pointerId) {
    const pointer = pointers.get(pointerId);
    if (!pointer) return;
    pointers.delete(pointerId);
    syncPressed(pointer.button);

    try {
      if (pointer.button.hasPointerCapture(pointerId)) pointer.button.releasePointerCapture(pointerId);
    } catch {
      // A pointer can be cancelled by the browser before capture is released.
    }

  }

  function inside(button, event) {
    const rect = button.getBoundingClientRect();
    return event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom;
  }

  for (const [button, direction] of buttons) {
    button.addEventListener("pointerdown", (event) => {
      if (!isPlaying() || pointers.has(event.pointerId)) return;
      event.preventDefault();
      pointers.set(event.pointerId, { button, direction });
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        pointers.delete(event.pointerId);
        return;
      }
      syncPressed(button);
      onDirection(direction);
    });

    button.addEventListener("pointerup", (event) => release(event.pointerId));
    button.addEventListener("pointercancel", (event) => release(event.pointerId));
    button.addEventListener("lostpointercapture", (event) => release(event.pointerId));
    button.addEventListener("pointermove", (event) => {
      const pointer = pointers.get(event.pointerId);
      if (pointer?.button === button && !inside(button, event)) release(event.pointerId);
    });
  }

  return {
    releaseAll() {
      for (const pointerId of [...pointers.keys()]) release(pointerId);
    },
    get activeCount() {
      return pointers.size;
    },
  };
}
