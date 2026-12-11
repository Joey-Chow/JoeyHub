import * as THREE from 'three';

export function bindHotspots({ scene, camera, canvas, hotspots, isPaused }) {
  const cueCenter = new THREE.Vector3();
  const cueTop = new THREE.Vector3();
  const cueBottom = new THREE.Vector3();
  let hoverPointer;
  let activeHotspot;
  let lastHoverCheck = -Infinity;

  const picker = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targetBounds = new THREE.Box3();
  const targetCenter = new THREE.Vector3();
  const hitAnchor = new THREE.Vector3();
  const projectedAnchor = new THREE.Vector3();

  function isTargetVisibleAt(target, distance) {
    picker.far = distance;
    const blocked = picker.intersectObjects(scene.children, true).some(item =>
      item.distance < distance - .015 && item.object.visible &&
      !item.object.material?.transparent && !target.getObjectById(item.object.id));
    picker.far = Infinity;
    return !blocked;
  }

  function isNearTarget(target, event, rect) {
    targetBounds.setFromObject(target);
    if (targetBounds.isEmpty()) return false;
    targetBounds.getCenter(targetCenter);
    const radius = event?.pointerType === 'touch' ? 24 : 17;
    for (const height of [.24, .52, .82]) {
      hitAnchor.copy(targetCenter);
      hitAnchor.y = THREE.MathUtils.lerp(targetBounds.min.y, targetBounds.max.y, height);
      projectedAnchor.copy(hitAnchor).project(camera);
      if (Math.abs(projectedAnchor.x) > 1 || Math.abs(projectedAnchor.y) > 1 ||
          projectedAnchor.z < -1 || projectedAnchor.z > 1) continue;
      const x = rect.left + (projectedAnchor.x + 1) * rect.width / 2;
      const y = rect.top + (1 - projectedAnchor.y) * rect.height / 2;
      if (event && Math.hypot(event.clientX - x, event.clientY - y) > radius) continue;
      pointer.set(projectedAnchor.x, projectedAnchor.y);
      picker.setFromCamera(pointer, camera);
      if (isTargetVisibleAt(target, hitAnchor.distanceTo(picker.ray.origin))) return true;
    }
    return false;
  }

  function cueLayout(target, rect) {
    targetBounds.setFromObject(target).getCenter(targetCenter);
    cueCenter.copy(targetCenter).project(camera);
    cueTop.copy(targetCenter).setY(targetBounds.max.y).project(camera);
    cueBottom.copy(targetCenter).setY(targetBounds.min.y).project(camera);
    const height = Math.max(40, Math.abs(cueTop.y - cueBottom.y) * rect.height / 2 + 24);
    return {
      x: rect.left + (cueCenter.x + 1) * rect.width / 2,
      y: rect.top + (1 - cueCenter.y) * rect.height / 2,
      width: Math.max(36, height * .64),
      height,
    };
  }

  function findHotspot(event, rect) {
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2);
    picker.setFromCamera(pointer, camera);
    let closest = Infinity;
    let directHit;
    for (const hotspot of hotspots) {
      const hit = picker.intersectObject(hotspot.target, true).find(item => item.object.visible);
      if (hit && hit.distance < closest && isTargetVisibleAt(hotspot.target, hit.distance)) {
        closest = hit.distance;
        directHit = hotspot;
      }
    }
    if (directHit) return directHit;

    if (activeHotspot) {
      const { x, y, width, height } = cueLayout(activeHotspot.target, rect);
      const inside = Math.hypot(
        (event.clientX - x) / (width / 2 + 2),
        (event.clientY - y) / (height / 2 + 2),
      ) <= 1;
      if (inside && isNearTarget(activeHotspot.target, null, rect)) return activeHotspot;
    }
    return hotspots.find(({ target }) => isNearTarget(target, event, rect));
  }

  function updateInteractionCue(milliseconds) {
    const paused = isPaused();
    if (paused || press || !hoverPointer) {
      if (paused || !press) {
        activeHotspot = undefined;
        lastHoverCheck = -Infinity;
      }
      for (const { cue } of hotspots) cue.hidden = true;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (milliseconds - lastHoverCheck >= 60) {
      activeHotspot = findHotspot(hoverPointer, rect);
      lastHoverCheck = milliseconds;
    }
    for (const hotspot of hotspots) hotspot.cue.hidden = hotspot !== activeHotspot;
    if (!activeHotspot) return;
    const { target, cue } = activeHotspot;
    const { x, y, width, height } = cueLayout(target, rect);
    cue.style.left = `${x}px`;
    cue.style.top = `${y}px`;
    cue.style.width = `${width}px`;
    cue.style.height = `${height}px`;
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
    findHotspot(event, canvas.getBoundingClientRect())?.activate();
  });

  return updateInteractionCue;
}
