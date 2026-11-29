
import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_URL = `${import.meta.env.BASE_URL}models/curiosity-cabinet.glb`;

export default function BedroomModel() {
  const { scene } = useGLTF(MODEL_URL);

  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    return {
      center,
      scale: 7 / Math.max(size.x, size.y, size.z, 0.001),
    };
  }, [scene]);

  return (
    <group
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
