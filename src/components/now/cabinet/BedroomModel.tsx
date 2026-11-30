
import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";

const MODEL_URL =
  `${import.meta.env.BASE_URL}models/curiosity-cabinet.glb`;

type Props = {
  onSelect: (index: number) => void;
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// The five existing story categories:
// 0 Career, 1 Research, 2 Campus,
// 3 Sports & Life, 4 Travel

function classifyName(name: string): number | null {
  const n = normalize(name);

  // Sports: goalie equipment and hockey
  if (
    /obo|goalie|helmet|hockey|field stick|trophy/.test(n)
  ) return 3;

  // Travel: luggage and suitcase
  if (
    /suitcase|luggage|travel bag/.test(n)
  ) return 4;

  // Research: robots, books and display shelves
  if (
    /robot|temi|research|shelf|book/.test(n)
  ) return 1;

  // Campus and personal memories
  if (
    /photo|poster|picture|carti|blond|house|on air|scarf|badgers|cap|hat|wardrobe/.test(n)
  ) return 2;

  // Sports & everyday life: bedroom
  if (
    /bed|duvet|pillow|blanket|throw|mattress/.test(n)
  ) return 3;

  // Career and coding
  if (
    /desk|monitor|keyboard|mouse|laptop|computer|chair|lamp/.test(n)
  ) return 0;

  return null;
}

function classifyObject(object: THREE.Object3D) {
  let current: THREE.Object3D | null = object;

  while (current) {
    const result = classifyName(current.name);
    if (result !== null) return result;

    current = current.parent;
  }

  return null;
}

export default function BedroomModel({
  onSelect,
}: Props) {
  const { scene } = useGLTF(MODEL_URL);

  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    // Preserve the scale that looks good now
    const scale =
      9 / Math.max(size.x, size.y, size.z, 0.001);

    return { center, scale };
  }, [scene]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    const index = classifyObject(event.object);

    if (index !== null) {
      event.stopPropagation();
      onSelect(index);
    }
  };

  const handlePointerMove = (
    event: ThreeEvent<PointerEvent>
  ) => {
    const index = classifyObject(event.object);

    document.body.style.cursor =
      index !== null ? "pointer" : "grab";
  };

  return (
    <group
      position={[
        -placement.center.x * placement.scale,
        -placement.center.y * placement.scale,
        -placement.center.z * placement.scale,
      ]}
      scale={placement.scale}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
