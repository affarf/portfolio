
import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";

// Keep the MODEL_URL that already works in your project
const MODEL_URL = `${import.meta.env.BASE_URL}models/curiosity-cabinet.glb`;

type BedroomModelProps = {
  onSelect: (index: number) => void;
};

function getExhibitIndex(object: THREE.Object3D): number | null {
  let current: THREE.Object3D | null = object;

  while (current) {
    const name = current.name.toLowerCase();

    if (/obo_fix|obo_duffel/.test(name)) return 3;
    if (/robot \||shelf.*robot/.test(name)) return 1;
    if (/storage.*suitcase|storage.*luggage/.test(name)) return 4;
    if (/art \| photo tile|afif_up \| \d\d_/.test(name)) return 2;
    if (/desk \| monitor|desk \| laptop|desk \| keyboard/.test(name)) {
      return 0;
    }

    current = current.parent;
  }

  return null;
}

export default function BedroomModel({
  onSelect,
}: BedroomModelProps) {
  const { scene } = useGLTF(MODEL_URL);

  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    const scale = 9 / Math.max(
      size.x,
      size.y,
      size.z,
      0.001
    );

    return { center, scale };
  }, [scene]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    const exhibit = getExhibitIndex(event.object);

    if (exhibit !== null) {
      event.stopPropagation();
      onSelect(exhibit);
    }
  };

  const handlePointerOver = (
    event: ThreeEvent<PointerEvent>
  ) => {
    const exhibit = getExhibitIndex(event.object);

    if (exhibit !== null) {
      document.body.style.cursor = "pointer";
    } else {
      document.body.style.cursor = "auto";
    }
  };

  return (
    <group
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
      scale={placement.scale}
      position={[
        -placement.center.x * placement.scale,
        -placement.center.y * placement.scale,
        -placement.center.z * placement.scale,
      ]}
    >
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
