import {
  BufferAttribute,
  CanvasTexture,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buyerBrands, drawBrand, factoryBrand } from '../../lib/looks';

export const colors = {
  floor: '#b4c0ba',
  wall: '#dfe6e1',
  metal: '#eef2ef',
  dark: '#3c4744',
  route: '#f7ab4a',
};

/** Makes something once for every key, and then gives the same one again. */
function remember<Args extends (string | number)[], Result>(
  make: (...args: Args) => Result,
) {
  const made = new Map<string, Result>();
  return (...args: Args): Result => {
    const key = args.join();
    if (!made.has(key)) made.set(key, make(...args));
    return made.get(key)!;
  };
}

/** Lays the cloth pattern on a shape from the side each face looks to, always at the same size. */
export function wrapCloth<Shape extends BufferGeometry>(shape: Shape): Shape {
  const size = 0.6;
  const p = shape.getAttribute('position');
  const n = shape.getAttribute('normal');
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const nz = Math.abs(n.getZ(i));
    let flat = [p.getX(i), p.getY(i)];
    if (nx > ny && nx > nz) flat = [p.getZ(i), p.getY(i)];
    else if (ny > nz) flat = [p.getX(i), p.getZ(i)];
    uv.set([flat[0]! / size, flat[1]! / size], i * 2);
  }
  shape.setAttribute('uv', new BufferAttribute(uv, 2));
  return shape;
}

export const boxShape = remember(
  (width: number, height: number, depth: number) =>
    wrapCloth(
      new RoundedBoxGeometry(
        width,
        height,
        depth,
        2,
        Math.min(width, height, depth) * 0.18,
      ),
    ),
);

export const plain = remember(
  (color: string) => new MeshStandardMaterial({ color, roughness: 0.8 }),
);

function paint(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { g: canvas.getContext('2d')!, texture };
}

/** The same patterns as the tiles on the board, painted for the 3D shapes. */
export const cloth = remember((name: string) => {
  const { g, texture } = paint(64, 64);
  const fill = (color: string, x = 0, y = 0, width = 64, height = 64) => {
    g.fillStyle = color;
    g.fillRect(x, y, width, height);
  };
  const lines = (step: number, draw: (at: number) => void) => {
    for (let at = 0; at < 64; at += step) draw(at);
  };
  const twill = (back: string, line: string) => {
    fill(back);
    g.strokeStyle = line;
    g.lineWidth = 3;
    for (let at = -64; at < 64; at += 8) {
      g.beginPath();
      g.moveTo(at, 64);
      g.lineTo(at + 64, 0);
      g.stroke();
    }
  };

  switch (name) {
    case 'denim':
      twill('#34528a', '#5578b5');
      break;
    case 'navy':
      twill('#26325c', '#3a4a80');
      break;
    case 'mustard':
      fill('#d2962b');
      lines(8, (at) => fill('#e5b24c', 0, at, 64, 4));
      break;
    case 'stripe':
      fill('#f4f1ea');
      lines(16, (at) => fill('#b8443a', at, 0, 6));
      break;
    case 'pin':
      fill('#edf3f9');
      lines(8, (at) => fill('#6d97c2', at, 0, 2));
      break;
    case 'linen':
      fill('#dccfb0');
      lines(4, (at) => {
        fill('rgb(120 104 72 / .22)', at, 0, 1);
        fill('rgb(120 104 72 / .22)', 0, at, 64, 1);
      });
      break;
    case 'check':
      fill('#e6efe9');
      lines(32, (at) => {
        fill('rgb(20 92 78 / .6)', at, 0, 16);
        fill('rgb(20 92 78 / .6)', 0, at, 64, 16);
      });
      break;
    case 'dots':
      fill('#c9567c');
      g.fillStyle = '#ffffff';
      for (const x of [16, 48]) {
        for (const y of [16, 48]) {
          g.beginPath();
          g.arc(x, y, 5, 0, 7);
          g.fill();
        }
      }
      break;
    default:
      fill('#a0aaa7');
  }
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return new MeshStandardMaterial({ map: texture, roughness: 0.95 });
});

/** Paints a logo. An SVG arrives a moment later, so the texture is sent again. */
function paintBrand(
  g: CanvasRenderingContext2D,
  texture: CanvasTexture,
  shape: string,
  x: number,
  y: number,
  size: number,
) {
  const image = new Image();
  image.onload = () => {
    g.drawImage(image, x, y, size, size);
    texture.needsUpdate = true;
  };
  image.src = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">${shape}</svg>`,
  )}`;
}

/** The logo of a buyer on a card with round corners. */
export const logoCard = remember((buyer: string) => {
  const brand = buyerBrands[buyer]!;
  const { g, texture } = paint(256, 256);
  g.fillStyle = brand.background;
  g.beginPath();
  g.roundRect(0, 0, 256, 256, 66);
  g.fill();

  paintBrand(g, texture, drawBrand(brand), 38, 38, 180);
  return new MeshStandardMaterial({
    map: texture,
    transparent: true,
    roughness: 0.7,
  });
});

/** The logo and the name of the factory, for the side of its truck. */
export const truckSign = remember((factoryId: number, factoryName: string) => {
  const brand = factoryBrand(factoryId);
  const { g, texture } = paint(747, 256);
  const word = factoryName.split(' ')[0]!;
  const { fontFamily } = getComputedStyle(document.body);
  g.fillStyle = brand.background;
  g.beginPath();
  g.roundRect(30, 30, 196, 196, 51);
  g.fill();
  g.font = `700 104px ${fontFamily}`;
  g.textBaseline = 'middle';
  g.fillText(word, 254, 134, 477);
  paintBrand(g, texture, drawBrand(brand), 56, 56, 144);
  return new MeshStandardMaterial({
    map: texture,
    transparent: true,
    roughness: 0.7,
  });
});
