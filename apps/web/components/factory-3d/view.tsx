import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { PMREMGenerator, Vector3, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const middle = new Vector3(0, 0, 0.6);
/** How much of the view the lot panel covers. */
const panelWidth = 370;

/** The camera: turn it by dragging, zoom with the wheel or two fingers. */
export function View({
  half,
  resets,
  panelOpen,
}: {
  /** Half the width of the building. */
  half: number;
  /** Goes up by one when someone asks for the first view again. */
  resets: number;
  panelOpen: boolean;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const canvas = useThree((state) => state.gl.domElement);
  const { width, height } = useThree((state) => state.size);
  const controls = useRef<OrbitControls>(null);

  useEffect(() => {
    const orbit = new OrbitControls(camera, canvas);
    Object.assign(orbit, {
      enableDamping: true,
      minPolarAngle: 0.25,
      maxPolarAngle: 1.35,
      minDistance: 22,
      maxDistance: 190,
    });
    orbit.target.copy(middle);
    controls.current = orbit;
    return () => orbit.dispose();
  }, [camera, canvas]);

  useEffect(() => {
    camera.clearViewOffset();
    fitFactory(camera, width, height, half);
    controls.current?.target.copy(middle);
  }, [camera, width, height, half, resets]);

  // Make the picture smaller, so that the open panel does not cover the rooms.
  useEffect(() => {
    if (panelOpen && width > 800) {
      const scale = (width - panelWidth) / width;
      const top = (height * (1 - scale)) / 2;
      camera.setViewOffset(
        width * scale,
        height * scale,
        0,
        -top,
        width,
        height,
      );
    } else {
      camera.clearViewOffset();
    }
  }, [camera, width, height, panelOpen, resets]);

  useFrame(() => {
    controls.current?.update();
  });
  return null;
}

/** Moves the camera back until the whole factory is in the picture. */
function fitFactory(
  camera: PerspectiveCamera,
  width: number,
  height: number,
  half: number,
) {
  // On a phone, look along the building, so that it fills the screen.
  const isTall = width / height < 0.9;
  const direction = isTall
    ? new Vector3(1, 1.25, 0.3)
    : new Vector3(0.42, 0.86, 1);
  direction.normalize();
  const edgeX = isTall ? 0.9 : 0.95;
  const edgeY = 1 - 90 / height;

  const corners = [-half - 0.75, half + 0.75].flatMap((x) => [
    new Vector3(x, 0, -12),
    new Vector3(x, 3.4, -12),
    new Vector3(x, 0, 13),
  ]);
  const isInside = (corner: Vector3) => {
    const { x, y } = corner.clone().project(camera);
    return Math.abs(x) < edgeX && Math.abs(y) < edgeY;
  };
  for (let distance = 30; distance < 185; distance++) {
    camera.position.copy(middle).addScaledVector(direction, distance);
    camera.lookAt(middle);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (corners.every(isInside)) break;
  }
}

export function Lights({ half }: { half: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  // Steel and glass need something to reflect.
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const reflections = generator.fromScene(new RoomEnvironment());
    Object.assign(scene, {
      environment: reflections.texture,
      environmentIntensity: 0.32,
    });
    return () => {
      reflections.dispose();
      generator.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <hemisphereLight args={['#eaf3ef', '#4a5450', 0.55]} />
      <directionalLight
        color="#fff1dc"
        intensity={1.95}
        position={[-16, 30, 14]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-half - 8.25, half + 8.25, 24, -24, 1, 80]}
        />
      </directionalLight>
    </>
  );
}
