
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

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


export default function BedroomModel({ onSelect }: Props) {
  const { scene } = useGLTF(MODEL_URL);
  const { clock } = useThree();

  const ringRef = useRef<THREE.Mesh>(null);

  const clickAnimation = useRef<{
    object: THREE.Object3D;
    originalScale: THREE.Vector3;
    start: number;
    point: THREE.Vector3;
  } | null>(null);

  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    const scale =
      9 / Math.max(size.x, size.y, size.z, 0.001);

    return { center, scale };
  }, [scene]);

  function resetAnimation() {
    const previous = clickAnimation.current;

    if (previous) {
      previous.object.scale.copy(previous.originalScale);
    }

    clickAnimation.current = null;
  }

  useEffect(() => {
    return () => {
      const previous = clickAnimation.current;

      if (previous) {
        previous.object.scale.copy(previous.originalScale);
      }

      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame(({ camera }) => {
    const animation = clickAnimation.current;

    if (!animation) {
      if (ringRef.current) {
        ringRef.current.visible = false;
      }
      return;
    }

    const duration = 0.35;
    const progress = Math.min(
      (clock.elapsedTime - animation.start) / duration,
      1
    );

    // Gentle bounce: 1 -> 1.12 -> 1
    const bounce =
      1 + 0.12 * Math.sin(progress * Math.PI);

    animation.object.scale
      .copy(animation.originalScale)
      .multiplyScalar(bounce);

    if (ringRef.current) {
      ringRef.current.visible = true;
      ringRef.current.position.copy(animation.point);

      // Always face the camera
      ringRef.current.quaternion.copy(camera.quaternion);

      ringRef.current.scale.setScalar(
        0.15 + progress * 0.55
      );

      const material =
        ringRef.current.material as THREE.MeshBasicMaterial;

      material.opacity = 0.65 * (1 - progress);
    }

    if (progress >= 1) {
      resetAnimation();

      if (ringRef.current) {
        ringRef.current.visible = false;
      }
    }
  });

  function handleClick(event: ThreeEvent<MouseEvent>) {
    const index = classifyObject(event.object);

    if (index === null) return;

    // Ignore clicks caused by dragging the room
    if (event.delta > 5) return;

    event.stopPropagation();

    resetAnimation();

    clickAnimation.current = {
      object: event.object,
      originalScale: event.object.scale.clone(),
      start: clock.elapsedTime,
      point: event.point.clone(),
    };

    onSelect(index);
  }

  function handlePointerMove(
    event: ThreeEvent<PointerEvent>
  ) {
    const index = classifyObject(event.object);

    document.body.style.cursor =
      index === null ? "grab" : "pointer";
  }

  return (
    <>
      <group
        scale={placement.scale}
        position={[
          -placement.center.x * placement.scale,
          -placement.center.y * placement.scale,
          -placement.center.z * placement.scale,
        ]}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <primitive object={scene} />
      </group>

      {/* Click feedback in world coordinates */}
      <mesh
        ref={ringRef}
        visible={false}
        renderOrder={10}
      >
        <ringGeometry args={[0.55, 0.7, 32]} />
        <meshBasicMaterial
          color="#8b4545"
          transparent
          opacity={0}
          depthTest={false}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
}


useGLTF.preload(MODEL_URL);
