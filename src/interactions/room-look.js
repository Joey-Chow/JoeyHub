import * as THREE from 'three';

export function bindRoomLook(canvas, camera) {
  const angles = new THREE.Euler(0, 0, 0, 'YXZ');
  let active = false;
  let pointer;

  function turn(yaw, pitch) {
    angles.y += yaw;
    angles.x = THREE.MathUtils.clamp(angles.x + pitch, -1.15, 1.15);
    camera.quaternion.setFromEuler(angles);
  }

  canvas.addEventListener('pointerdown', event => {
    if (!active || !event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    turn((event.clientX - pointer.x) * .005, (event.clientY - pointer.y) * .005);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (pointer?.id === event.pointerId) pointer = undefined;
  });
  canvas.addEventListener('keydown', event => {
    if (!active) return;
    const direction = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[event.key];
    if (!direction) return;
    event.preventDefault();
    turn(...direction);
  });

  return {
    enter(label) {
      angles.setFromQuaternion(camera.quaternion, 'YXZ');
      active = true;
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', label + '视角，使用方向键环顾');
    },
    exit() {
      if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
      pointer = undefined;
      active = false;
      canvas.removeAttribute('tabindex');
      canvas.removeAttribute('aria-label');
    },
  };
}
