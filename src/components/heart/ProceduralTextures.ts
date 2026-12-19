import * as THREE from 'three';

/**
 * Generates a seamless procedural myocardial muscle-fiber bump map
 * so the 3D heart surface exhibits subtle organic striations and sheen.
 */
export function createMyocardiumBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle diagonal muscle fiber bundles
    for (let i = 0; i < 420; i++) {
      const y = Math.random() * size;
      const x = Math.random() * size;
      const len = 18 + Math.random() * 44;
      const shade = Math.floor(105 + Math.random() * 46);
      ctx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.28)`;
      ctx.lineWidth = 1 + Math.random() * 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(
        x + len * 0.35,
        y + (Math.random() - 0.3) * 8,
        x + len * 0.7,
        y + (Math.random() - 0.3) * 8,
        x + len,
        y + 4
      );
      ctx.stroke();
    }

    // Fine organic micro-grain
    for (let i = 0; i < 1200; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      const v = Math.random() > 0.5 ? 148 : 108;
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.14)`;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}
