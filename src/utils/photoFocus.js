import * as THREE from 'three';

/**
 * Return a photo transform in its parent group's local coordinate space.
 * The photo's local +Z normal is oriented toward the active camera.
 */
export function getCameraFocusTransform(
  camera,
  parent,
  distance = 26
) {
  camera.updateMatrixWorld(true);
  parent.updateMatrixWorld(true);

  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const viewDirection = camera.getWorldDirection(new THREE.Vector3()).normalize();
  const worldPosition = cameraPosition.addScaledVector(viewDirection, distance);

  const lookObject = new THREE.Object3D();
  lookObject.position.copy(worldPosition);
  lookObject.lookAt(camera.getWorldPosition(new THREE.Vector3()));
  lookObject.updateMatrix();

  const parentWorldQuaternion = parent.getWorldQuaternion(new THREE.Quaternion());
  const localQuaternion = parentWorldQuaternion.invert().multiply(lookObject.quaternion);
  const localPosition = parent.worldToLocal(worldPosition.clone());

  return { position: localPosition, quaternion: localQuaternion };
}

/** Scale a 1.5-world-unit-tall Polaroid to a fraction of the camera viewport height. */
export function getCameraFocusScale(
  camera,
  distance,
  viewportHeightFraction = 0.52
) {
  const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  return (visibleHeight * viewportHeightFraction) / 1.5;
}
