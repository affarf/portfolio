
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import housePoster from "../../../assets/now/house_poster.png";
import cartiPoster from "../../../assets/now/carti_concert.png";
import blondPoster from "../../../assets/now/blond_poster.png";

const MODEL_URL =
  `${import.meta.env.BASE_URL}models/curiosity-cabinet.glb`;

type Props = {
  onSelect: (index: number) => void;
};

type ItemId =
  | "obo"
  | "computer"
  | "robot"
  | "travel"
  | "bed"
  | "house"
  | "carti"
  | "frank"
  | "memories";

const ITEM_STORIES: Record<ItemId, number> = {
  obo: 3,
  computer: 0,
  robot: 1,
  travel: 4,
  bed: 3,
  house: 5,
  carti: 6,
  frank: 7,
  memories: 8,
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}


function classifyName(name: string): number | null {
  const n = normalize(name);

  // SPECIFIC POSTERS FIRST
  // 5 = House M.D.
  // 6 = Playboi Carti
  // 7 = Frank Ocean


  // HOUSE M.D. — exhibit 5
  if (
    /^afif poster image 1$/.test(n) ||
    /^art framed poster 1$/.test(n) ||
    /^art picture 1$/.test(n) ||
    /\bhouse\b/.test(n)
  ) return 5;

  // PLAYBOI CARTI — exhibit 6
  if (/\bcarti\b/.test(n)) return 6;

  // FRANK OCEAN — exhibit 7
  if (
    /^afif poster image 0$/.test(n) ||
    /^art framed poster 0$/.test(n) ||
    /^art picture 0$/.test(n) ||
    /\bfrank\b|\bblond\b|\bblonde\b/.test(n)
  ) return 7;


  // SPORTS
  if (/obo|goalie|helmet|hockey|field stick|trophy/.test(n))
    return 3;

  // TRAVEL
  if (/suitcase|luggage|travel bag/.test(n))
    return 4;

  // RESEARCH
  if (/robot|temi|research|shelf|book/.test(n))
    return 1;

  // CAMPUS & PERSONAL MEMORIES

    // Nine-photo memory wall
        // Only the nine-photo wall, not desk accessories
        if (
        /^afif up 0[1-9] /.test(n) ||
        /^art photo tile [0-2] [0-2]$/.test(n)
        ) return 8;
  // Other posters still go to Campus Life
  if (
    /photo|poster|picture|on air|scarf|badgers|cap|hat|wardrobe/.test(n)
  ) return 2;

  // BEDROOM & SPORTS LIFE
  if (/bed|duvet|pillow|blanket|throw|mattress/.test(n))
    return 3;

  // CAREER
  if (/desk|monitor|keyboard|mouse|laptop|computer|chair|lamp/.test(n))
    return 0;

  return null;
}


function classifyObject(
  object: THREE.Object3D
): number | null {
  let current: THREE.Object3D | null = object;

  // First: check interactive parent groups.
  while (current) {
    const itemId = current.userData.interactiveId as
      | ItemId
      | undefined;

    if (itemId && itemId in ITEM_STORIES) {
      return ITEM_STORIES[itemId];
    }

    current = current.parent;
  }

  // Second: fall back to individual object names.
  current = object;

  while (current) {
    const index = classifyName(current.name);

    if (index !== null) return index;

    current = current.parent;
  }

  return null;
}

function getItemId(name: string): ItemId | null {
  const n = normalize(name);

  if (/obo|goalie bag/.test(n)) return "obo";

  if (/suitcase|luggage/.test(n)) return "travel";

  if (/robot|temi/.test(n)) return "robot";

  if (/bed|duvet|pillow|mattress|throw/.test(n))
    return "bed";

  if (/desk|monitor|keyboard|mouse|laptop/.test(n))
    return "computer";

  return null;
}

/**
 * Create one physical group around an item.
 *
 * The group's pivot is placed at the item's bounding-box
 * center. All selected meshes keep their world positions.
 */
function createItemGroup(
  scene: THREE.Group,
  id: ItemId,
  meshes: THREE.Mesh[]
): THREE.Group | null {
  if (meshes.length === 0) return null;

  scene.updateMatrixWorld(true);

  const bounds = new THREE.Box3();

  meshes.forEach((mesh) => {
    bounds.expandByObject(mesh);
  });

  const worldCenter = bounds.getCenter(new THREE.Vector3());

  // Convert the center into the scene's local coordinates.
  const localCenter = scene.worldToLocal(worldCenter.clone());

  const group = new THREE.Group();

  group.name = `INTERACTIVE | ${id.toUpperCase()}`;
  group.userData.interactiveId = id;
  group.position.copy(localCenter);

  scene.add(group);
  scene.updateMatrixWorld(true);

  meshes.forEach((mesh) => {
    // Preserve world position, rotation and scale
    // while changing the parent.
    group.attach(mesh);
  });

  return group;
}

/**
 * Locate a physical item and collect its parts.
 *
 * Named pieces are included, plus unnamed nearby pieces
 * such as straps, lettering and handles.
 */
function findPhysicalParts(
  scene: THREE.Group,
  id: ItemId,
  alreadyGrouped: Set<THREE.Mesh>
): THREE.Mesh[] {
  const allMeshes: THREE.Mesh[] = [];

  scene.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh &&
      !alreadyGrouped.has(obj)
    ) {
      allMeshes.push(obj);
    }
  });


// Specific poster parts.
// Group by exact Blender object identity,
// not by proximity to other wall decorations.

if (id === "memories") {
  return allMeshes.filter((mesh) => {
    const n = normalize(mesh.name);

    // Only the nine numbered wall photographs.
    const wallPhoto = /^afif up 0[1-9] /.test(n);

    // Only their 3x3 wall frames.
    const wallFrame =
      /^art photo tile [0-2] [0-2]$/.test(n);

    return wallPhoto || wallFrame;
  });
}

if (id === "house") {
  return allMeshes.filter((mesh) => {
    const n = normalize(mesh.name);

    return (
      /^art framed poster 1(?: \d+)?$/.test(n) ||
      /^art picture 1(?: \d+)?$/.test(n) ||
      /^afif poster image 1(?: \d+)?$/.test(n)
    );
  });
}

if (id === "frank") {
  return allMeshes.filter((mesh) => {
    const n = normalize(mesh.name);

    return (
      /^art framed poster 0(?: \d+)?$/.test(n) ||
      /^art picture 0(?: \d+)?$/.test(n) ||
      /^afif poster image 0(?: \d+)?$/.test(n)
    );
  });
}

if (id === "carti") {
  return allMeshes.filter((mesh) => {
    const n = normalize(mesh.name);

    return (
      /^carti /.test(n)
    );
  });
}

  // COMPUTER ONLY
  // Do not include unrelated items sitting on the desk.
  if (id === "computer") {
    return allMeshes.filter((mesh) => {
      const n = normalize(mesh.name);

      // Explicitly exclude personal desk items.
      if (
        /phone|iphone|photo|picture|frame|lamp|pencil|pen case|stationery|notebook|cup|mug/.test(n)
      ) {
        return false;
      }

      // Only the computer equipment.
      return (
        /monitor|keyboard|mouse|laptop|computer|screen|display/.test(n)
      );
    });
  }



  // Find likely anchor meshes for the item
  const anchors = allMeshes.filter((mesh) => {
    const name = normalize(mesh.name);

        switch (id) {
        case "obo":
            return /obo.*bag body|bag body/.test(name);

        case "travel":
            return /suitcase|luggage/.test(name);

        case "robot":
            return /robot.*body|robot.*head|temi/.test(name);

        case "bed":
            return /bed.*frame|bed.*base|mattress/.test(name);

        default:
            return false;
        }
  });

  if (!anchors.length) {
    console.warn(`No anchor found for ${id}`);
    return [];
  }

  // Use the biggest anchor as the item's main body
  anchors.sort((a, b) => {
    const sizeA = new THREE.Box3()
      .setFromObject(a)
      .getSize(new THREE.Vector3());

    const sizeB = new THREE.Box3()
      .setFromObject(b)
      .getSize(new THREE.Vector3());

    return (
      sizeB.x * sizeB.y * sizeB.z -
      sizeA.x * sizeA.y * sizeA.z
    );
  });

  const mainBody = anchors[0];

  const area = new THREE.Box3().setFromObject(mainBody);

  // Give the item room for trim, handles, lettering, etc.
  const size = area.getSize(new THREE.Vector3());

  const padding =
    id === "obo" || id === "travel" ? 0.2 : 0.08;

  area.expandByVector(
    new THREE.Vector3(
      Math.max(size.x * 0.15, padding),
      Math.max(size.y * 0.15, padding),
      Math.max(size.z * 0.15, padding)
    )
  );

  const selected: THREE.Mesh[] = [];

  for (const mesh of allMeshes) {
    const name = normalize(mesh.name);
    const meshBox = new THREE.Box3().setFromObject(mesh);
    const center = meshBox.getCenter(new THREE.Vector3());

    const nearby = area.containsPoint(center);
    const named = getItemId(mesh.name) === id;

    // Only group items within the physical area.
    // This prevents similarly named objects elsewhere
    // in the room from joining the animation.
    if (nearby || (named && area.intersectsBox(meshBox))) {
      // Avoid grouping large pieces of surrounding room
      // architecture just because their center is nearby.
      const dimensions = meshBox.getSize(new THREE.Vector3());

      const reasonableSize =
        dimensions.x <= size.x + 0.7 &&
        dimensions.y <= size.y + 0.7 &&
        dimensions.z <= size.z + 0.7;

      if (reasonableSize) {
        selected.push(mesh);
      }
    }
  }


  // Include the entire helmet and its face cage
  // when grouping the OBO bag.
  if (id === "obo") {
    const helmetParts = allMeshes.filter((mesh) => {
      const name = normalize(mesh.name);

      return /helmet|faceguard|face guard|facemask|face mask|cage|grille|grill/.test(name);
    });

    // Only use helmet parts near this particular OBO bag.
    const helmetSearchArea = area.clone().expandByVector(
      new THREE.Vector3(0.35, 0.8, 0.35)
    );

    const helmetBounds = new THREE.Box3();

    for (const mesh of helmetParts) {
      const box = new THREE.Box3().setFromObject(mesh);

      if (helmetSearchArea.intersectsBox(box)) {
        helmetBounds.union(box);

        if (!selected.includes(mesh)) {
          selected.push(mesh);
        }
      }
    }

    // Catch generic Blender meshes used for the cage bars,
    // which may just be named Cube, Cylinder, etc.
    if (!helmetBounds.isEmpty()) {
      helmetBounds.expandByScalar(0.14);

      for (const mesh of allMeshes) {
        if (selected.includes(mesh)) continue;

        const box = new THREE.Box3().setFromObject(mesh);
        const dimensions = box.getSize(new THREE.Vector3());

        const smallPart =
          dimensions.x < 0.65 &&
          dimensions.y < 0.65 &&
          dimensions.z < 0.65;

        if (smallPart && helmetBounds.intersectsBox(box)) {
          selected.push(mesh);
        }
      }
    }
  }

  return selected;
}


function prepareInteractiveScene(original: THREE.Group) {
  // Clone before reparenting: don't mutate the cached GLB.
  const scene = original.clone(true);

  scene.updateMatrixWorld(true);

  const groupedMeshes = new Set<THREE.Mesh>();

  const groups = new Map<ItemId, THREE.Group>();

  // Group smaller objects first, to reduce overlap.
const items: ItemId[] = [
  "memories",
  "house",
  "carti",
  "frank",
  "obo",
  "travel",
  "robot",
  "computer",
  "bed",
];

  items.forEach((id) => {
    const parts = findPhysicalParts(
      scene,
      id,
      groupedMeshes
    );

    const group = createItemGroup(scene, id, parts);

    if (group) {
      parts.forEach((mesh) => groupedMeshes.add(mesh));
      groups.set(id, group);

      console.log(
        `[Bedroom] ${id}: grouped ${parts.length} meshes`
      );
    }
  });

  scene.updateMatrixWorld(true);

  return { scene, groups };
}

export default function BedroomModel({ onSelect }: Props) {
  const { scene: originalScene } = useGLTF(MODEL_URL);
  const { clock } = useThree();

  const ringRef = useRef<THREE.Mesh>(null);

  const clickAnimation = useRef<{
    object: THREE.Object3D;
    originalScale: THREE.Vector3;
    start: number;
    point: THREE.Vector3;
  } | null>(null);

  const prepared = useMemo(
    () => prepareInteractiveScene(originalScene),
    [originalScene]
  );

  const scene = prepared.scene;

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

    const bounce =
      1 + 0.10 * Math.sin(progress * Math.PI);

    animation.object.scale
      .copy(animation.originalScale)
      .multiplyScalar(bounce);

    if (ringRef.current) {
      ringRef.current.visible = true;
      ringRef.current.position.copy(animation.point);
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

  function findAnimatedObject(
    object: THREE.Object3D
  ): THREE.Object3D {
    let current: THREE.Object3D | null = object;

    while (current) {
      if (current.userData.interactiveId) {
        return current;
      }

      current = current.parent;
    }

    // Other small decorative meshes retain their own bounce.
    return object;
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    const index = classifyObject(event.object);

    if (index === null || event.delta > 5) return;

    event.stopPropagation();

    resetAnimation();

    const target = findAnimatedObject(event.object);

    clickAnimation.current = {
      object: target,
      originalScale: target.scale.clone(),
      start: clock.elapsedTime,
      point: event.point.clone(),
    };

    console.log("[Bedroom click]", {
  mesh: event.object.name,
  group: target.name,
  exhibitIndex: index,
});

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
