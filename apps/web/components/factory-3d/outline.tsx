import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three';
import type { Carts } from './labels';

const HOVERED = 1;
const CHOSEN = 2;

/**
 * Draws the scene, and then a line around the hovered and the chosen cart.
 *
 * Both carts are drawn once more, flat, into a small picture: hovered in red,
 * chosen in green. A shader then draws the line where that colour ends.
 */
export function SceneWithOutline({
  carts,
  hoveredId,
  chosenId,
  onReady,
}: {
  carts: Carts;
  hoveredId: number | undefined;
  chosenId: number | undefined;
  /** Called once, when the first picture is there. */
  onReady: () => void;
}) {
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const tools = useMemo(() => createTools(), []);

  useEffect(() => {
    tools.picture.setSize(size.width * dpr, size.height * dpr);
    tools.lineWidth.set(2.6 / size.width, 2.6 / size.height);
  }, [tools, size, dpr]);
  useEffect(() => () => tools.picture.dispose(), [tools]);

  useMark(carts, hoveredId, HOVERED);
  useMark(carts, chosenId, CHOSEN);

  // Preparing the materials takes a while. This way the page does not freeze meanwhile.
  const isPrepared = useRef(false);
  useEffect(() => {
    let left = false;
    Promise.all([
      gl.compileAsync(scene, camera),
      gl.compileAsync(tools.sheet, tools.sheetCamera),
    ]).then(() => {
      isPrepared.current = !left;
    });
    return () => {
      left = true;
    };
  }, [tools, gl, scene, camera]);
  const pictures = useRef(0);

  // The number 1 tells React Three Fiber that we draw the picture ourselves.
  useFrame(({ gl, scene, camera }) => {
    if (!isPrepared.current) return;
    if (++pictures.current === 2) onReady();
    // Shadows are half of the work, and nobody sees that they are two frames late.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = gl.info.render.frame % 3 === 0;
    gl.render(scene, camera);
    if (hoveredId === undefined && chosenId === undefined) return;

    gl.setRenderTarget(tools.picture);
    gl.setClearColor('#000000', 0);
    gl.clear();
    gl.autoClear = false;
    for (const mark of [CHOSEN, HOVERED] as const) {
      gl.clearDepth();
      camera.layers.set(mark);
      scene.overrideMaterial = tools.flat[mark];
      gl.render(scene, camera);
    }
    scene.overrideMaterial = null;
    camera.layers.set(0);
    gl.setRenderTarget(null);
    gl.render(tools.sheet, tools.sheetCamera);
    gl.autoClear = true;
  }, 1);

  return null;
}

/** Puts a cart and all its parts in a layer, so that it can be drawn alone. */
function useMark(carts: Carts, lotId: number | undefined, layer: number) {
  useEffect(() => {
    const object = lotId === undefined ? undefined : carts.current.get(lotId);
    object?.traverse((part) => part.layers.enable(layer));
    return () => object?.traverse((part) => part.layers.disable(layer));
  }, [carts, lotId, layer]);
}

function createTools() {
  const picture = new WebGLRenderTarget(1, 1, { samples: 4 });
  const lineWidth = new Vector2();
  const line = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      picture: { value: picture.texture },
      lineWidth: { value: lineWidth },
      hovered: { value: new Color('#ff8a1f') },
      chosen: { value: new Color('#8bb8ff') },
    },
    vertexShader: `
      varying vec2 at;
      void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      uniform sampler2D picture;
      uniform vec2 lineWidth;
      uniform vec3 hovered, chosen;
      varying vec2 at;
      void main() {
        vec2 here = texture2D(picture, at).rg, near = here;
        for (int i = 0; i < 16; i++) {
          float a = float(i) * 0.3927;
          vec2 step = vec2(cos(a), sin(a)) * lineWidth;
          near = max(near, texture2D(picture, at + step).rg);
          near = max(near, texture2D(picture, at + step * 0.5).rg);
        }
        vec2 edge = clamp(near - here, 0.0, 1.0);
        vec3 color = mix(chosen, hovered, step(0.01, edge.r));
        gl_FragColor = vec4(color, max(edge.r, edge.g));
        #include <colorspace_fragment>
      }`,
  });
  const paper = new Mesh(new PlaneGeometry(2, 2), line);
  paper.frustumCulled = false;
  const sheet = new Scene();
  sheet.add(paper);

  return {
    picture,
    lineWidth,
    sheet,
    sheetCamera: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    flat: {
      [HOVERED]: new MeshBasicMaterial({ color: '#ff0000', side: DoubleSide }),
      [CHOSEN]: new MeshBasicMaterial({ color: '#00ff00', side: DoubleSide }),
    },
  };
}
