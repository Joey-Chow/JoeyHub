import * as THREE from 'three';

export function bindHotspot({ scene, camera, canvas, target, interactionCue, isPaused, activate }) {
  interactionCue.dataset.sceneHotspot = '';
  const cueCenter = new THREE.Vector3();
  const cueTop = new THREE.Vector3();
  const cueBottom = new THREE.Vector3();
  let hoverPointer;
  let lastHoverCheck = -Infinity;

  const picker = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targetBounds = new THREE.Box3();
  const targetCenter = new THREE.Vector3();
  const hitAnchor = new THREE.Vector3();
  const projectedAnchor = new THREE.Vector3();

  function isTargetVisibleAt(distance) {
    picker.far = distance;
    const blocked = picker.intersectObjects(scene.children, true).some(item =>
      item.distance < distance - .015 && item.object.visible &&
      !item.object.material?.transparent && !target.getObjectById(item.object.id));
    picker.far = Infinity;
    return !blocked;
  }

  function isNearTarget(event, rect) {
    targetBounds.setFromObject(target);
    if (targetBounds.isEmpty()) return false;
    targetBounds.getCenter(targetCenter);
    const radius = event.pointerType === 'touch' ? 24 : 17;
    for (const height of [.24, .52, .82]) {
      hitAnchor.copy(targetCenter);
      hitAnchor.y = THREE.MathUtils.lerp(targetBounds.min.y, targetBounds.max.y, height);
      projectedAnchor.copy(hitAnchor).project(camera);
      if (Math.abs(projectedAnchor.x) > 1 || Math.abs(projectedAnchor.y) > 1 ||
          projectedAnchor.z < -1 || projectedAnchor.z > 1) continue;
      const x = rect.left + (projectedAnchor.x + 1) * rect.width / 2;
      const y = rect.top + (1 - projectedAnchor.y) * rect.height / 2;
      if (Math.hypot(event.clientX - x, event.clientY - y) > radius) continue;
      pointer.set(projectedAnchor.x, projectedAnchor.y);
      picker.setFromCamera(pointer, camera);
      if (isTargetVisibleAt(hitAnchor.distanceTo(picker.ray.origin))) return true;
    }
    return false;
  }

  function updateInteractionCue(milliseconds) {
    const rect = canvas.getBoundingClientRect();
    if (!hoverPointer || press || isPaused()) {
      interactionCue.hidden = true;
    } else if (milliseconds - lastHoverCheck >= 60) {
      interactionCue.hidden = !isNearTarget(hoverPointer, rect);
      lastHoverCheck = milliseconds;
    }
    if (interactionCue.hidden) return;
    targetBounds.setFromObject(target).getCenter(targetCenter);
    cueCenter.copy(targetCenter).project(camera);
    cueTop.copy(targetCenter).setY(targetBounds.max.y).project(camera);
    cueBottom.copy(targetCenter).setY(targetBounds.min.y).project(camera);
    const height = Math.max(40, Math.abs(cueTop.y - cueBottom.y) * rect.height / 2 + 24);
    interactionCue.style.left = `${rect.left + (cueCenter.x + 1) * rect.width / 2}px`;
    interactionCue.style.top = `${rect.top + (1 - cueCenter.y) * rect.height / 2}px`;
    interactionCue.style.width = `${Math.max(36, height * .64)}px`;
    interactionCue.style.height = `${height}px`;
  }

  let press;
  canvas.addEventListener('pointerleave', () => { hoverPointer = undefined; });
  canvas.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : undefined;
  });
  canvas.addEventListener('pointermove', event => {
    hoverPointer = event.pointerType === 'mouse' && event.buttons === 0 ? event : undefined;
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 7) {
      press = undefined;
    }
  });
  canvas.addEventListener('pointercancel', () => { press = undefined; });
  canvas.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    press = undefined;
    if (distance > 7 || isPaused()) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2);
    picker.setFromCamera(pointer, camera);
    const hit = picker.intersectObject(target, true).find(item => item.object.visible);
    if ((hit && isTargetVisibleAt(hit.distance)) || isNearTarget(event, rect)) {
      activate();
    }
  });

  return updateInteractionCue;
}
