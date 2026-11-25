import * as THREE from 'three';

/**
 * High-performance Texture Cache & Lazy Loading Manager
 * 
 * Features:
 * - Shared texture cache across all 3D cells to prevent duplicate network requests and VRAM bloat
 * - Controlled concurrency queue (max 4 concurrent loads) to prevent main-thread/WebGL stalls
 * - Standardized sRGB color space & optimal mipmap filtering
 */

const textureCache = new Map();
const inFlightRequests = new Map();
const loadQueue = [];
let activeLoads = 0;
const MAX_CONCURRENT_LOADS = 4;

const loader = new THREE.TextureLoader();

function processQueue() {
  if (activeLoads >= MAX_CONCURRENT_LOADS || loadQueue.length === 0) return;

  const item = loadQueue.shift();
  activeLoads++;

  loader.load(
    item.url,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;

      textureCache.set(item.url, texture);
      inFlightRequests.delete(item.url);
      activeLoads--;

      item.resolve(texture);
      processQueue();
    },
    undefined,
    (err) => {
      console.warn(`Failed to load texture: ${item.url}`, err);
      inFlightRequests.delete(item.url);
      activeLoads--;

      item.reject(err);
      processQueue();
    }
  );
}

export function loadTexture(url, priority = false) {
  if (!url) return Promise.resolve(null);

  // Return immediately if cached
  if (textureCache.has(url)) {
    return Promise.resolve(textureCache.get(url));
  }

  // Reuse in-flight promise if already requested
  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const promise = new Promise((resolve, reject) => {
    const queueItem = { url, resolve, reject };
    if (priority) {
      loadQueue.unshift(queueItem);
    } else {
      loadQueue.push(queueItem);
    }
    processQueue();
  });

  inFlightRequests.set(url, promise);
  return promise;
}

export function getCachedTexture(url) {
  return textureCache.get(url) || null;
}
