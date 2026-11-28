import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { getCameraFocusScale, getCameraFocusTransform } from '../src/utils/photoFocus.js';

function makeScene() {
  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 1000);
  camera.position.set(0, 8, 60);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);

  const translatedPhotoParent = new THREE.Group();
  translatedPhotoParent.position.set(0, -6, 0);
  translatedPhotoParent.updateMatrixWorld(true);

  return { camera, translatedPhotoParent };
}

test('camera focus transform projects to the exact viewport centre with a translated parent', () => {
  const { camera, translatedPhotoParent } = makeScene();
  const { position } = getCameraFocusTransform(camera, translatedPhotoParent, 26);
  const worldPosition = translatedPhotoParent.localToWorld(position.clone());
  const projected = worldPosition.clone().project(camera);

  assert.ok(Math.abs(projected.x) < 1e-6, `expected centred x, got ${projected.x}`);
  assert.ok(Math.abs(projected.y) < 1e-6, `expected centred y, got ${projected.y}`);
  assert.ok(Math.abs(camera.position.distanceTo(worldPosition) - 26) < 1e-6);
});

test('focused Polaroid front normal faces the camera after parent-space conversion', () => {
  const { camera, translatedPhotoParent } = makeScene();
  const { position, quaternion } = getCameraFocusTransform(camera, translatedPhotoParent, 26);
  const worldPosition = translatedPhotoParent.localToWorld(position.clone());
  const parentWorldQuaternion = translatedPhotoParent.getWorldQuaternion(new THREE.Quaternion());
  const worldQuaternion = parentWorldQuaternion.multiply(quaternion);
  const photoNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuaternion).normalize();
  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const directionToCamera = cameraPosition.sub(worldPosition).normalize();

  assert.ok(photoNormal.dot(directionToCamera) > 0.99999);
});

test('focus scale makes the Polaroid occupy the requested share of the viewport height', () => {
  const { camera } = makeScene();
  const fraction = 0.52;
  const distance = 26;
  const scale = getCameraFocusScale(camera, distance, fraction);
  const viewportHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const actualFraction = (1.5 * scale) / viewportHeight;

  assert.ok(Math.abs(actualFraction - fraction) < 0.01);
});
