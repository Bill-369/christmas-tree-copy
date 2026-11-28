import type * as THREE from 'three';

export function getCameraFocusTransform(
  camera: THREE.Camera,
  parent: THREE.Object3D,
  distance?: number
): { position: THREE.Vector3; quaternion: THREE.Quaternion };

export function getCameraFocusScale(
  camera: THREE.PerspectiveCamera,
  distance: number,
  viewportHeightFraction?: number
): number;
