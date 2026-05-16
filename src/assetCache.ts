import { Object3D } from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils';

const loader = new FBXLoader();
const fbxCache = new Map<string, Promise<Object3D>>();

export const loadFbx = (url: string): Promise<Object3D> => {
  if (!fbxCache.has(url)) {
    fbxCache.set(url, loader.loadAsync(url));
  }
  return fbxCache.get(url)!;
};

export const loadFbxClone = async (url: string): Promise<Object3D> => {
  const base = await loadFbx(url);
  return SkeletonUtils.clone(base) as Object3D;
};
