
import { Suspense, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { carouselCards } from '../nowData';
import './MemoryCabinet.css';
import BedroomModel from './BedroomModel';
import MemoryCollage from './MemoryCollage';

type Position = [number, number, number];


const exhibitDetails = [
  {
    name: 'Career',
    description: 'Building dashboards and making complicated work simpler',
    object: 'THE LITTLE COMPUTER',
  },
  {
    name: 'Research',
    description: 'Exploring how humans and robots interact',
    object: 'THE LITTLE ROBOT',
  },
  {
    name: 'Campus Life',
    description: 'Good people, big ideas, and campus adventures',
    object: 'THE LITTLE TROPHY',
  },
  {
    name: 'Sports & Life',
    description: 'Goalkeeper by choice, always up for a challenge',
    object: 'THE GOALKEEPER CORNER',
  },
  {
    name: 'Travel',
    description: 'Collecting memories, one destination at a time',
    object: 'THE LITTLE SUITCASE',
  },


  {
    name: 'House M.D.',
    description:
      'My all-time favorite TV show. The medical mysteries, House’s sarcasm, and the complicated characters keep me hooked',
    object: 'THE HOUSE M.D. POSTER',
  },
  {
    name: 'Playboi Carti',
    description:
      'My go-to music when I want something loud, energetic, and full of hype',
    object: 'THE CARTI CONCERT POSTER',
  },
  {
    name: 'Frank Ocean',
    description:
      'The soundtrack for slower moments. Frank Ocean is what I listen to when I want to relax and unwind',
    object: 'THE BLOND POSTER',
  },
  {
  name: 'Little Memories',
  description:
    'A few snapshots of places I’ve been, people I’ve met, and moments worth keeping.',
  object: 'THE PHOTO WALL',
},

];


const spots: Position[] = [
  [-2.2, 0, -0.85],       // Career — rear left
  [1.5, 0, -0.85],        // Research — rear right
  [-2.65, -0.85, 1.0],   // Campus Life — front left
  [0, -0.85, 1.2],       // Sports — front center
  [2.6, -0.85, 1.0],     // Travel — front right
];


function Box({
  position,
  scale,
  color,
  metalness = 0,
  roughness = 0.78,
}: {
  position: Position;
  scale: Position;
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={scale} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
      />
    </mesh>
  );
}

function Sphere({
  position,
  radius,
  color,
  metalness = 0,
}: {
  position: Position;
  radius: number;
  color: string;
  metalness?: number;
}) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[radius, 24, 20]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={0.48}
      />
    </mesh>
  );
}

function ExhibitModel({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <group>
          {/* Laptop */}
          <Box position={[0, -0.32, 0.1]} scale={[1.12, 0.09, 0.68]} color="#d1c8b5" metalness={0.3} />
          <Box position={[0, 0.12, -0.14]} scale={[1.1, 0.8, 0.1]} color="#343b3d" />
          <Box position={[0, 0.12, -0.075]} scale={[0.96, 0.64, 0.025]} color="#567b78" />
          <Box position={[0, 0.01, -0.055]} scale={[0.59, 0.035, 0.01]} color="#c2dfc9" />
          <Box position={[-0.17, -0.10, -0.055]} scale={[0.25, 0.025, 0.01]} color="#e3bf84" />
          <Box position={[0, -0.375, 0.1]} scale={[1.2, 0.035, 0.74]} color="#a5a49c" />
        </group>
      );

    case 1:
      return (
        <group>
          {/* Friendly miniature robot */}
          <mesh position={[0, -0.10, 0]} castShadow>
            <capsuleGeometry args={[0.31, 0.49, 8, 20]} />
            <meshStandardMaterial color="#e8e4db" roughness={0.35} />
          </mesh>
          <Sphere position={[0, 0.44, 0.05]} radius={0.30} color="#f3f0e7" />
          <Box position={[0, 0.44, 0.29]} scale={[0.42, 0.18, 0.09]} color="#314a51" />
          <Sphere position={[-0.105, 0.45, 0.35]} radius={0.035} color="#b6dfd3" />
          <Sphere position={[0.105, 0.45, 0.35]} radius={0.035} color="#b6dfd3" />
          <Box position={[0, -0.52, 0]} scale={[0.82, 0.12, 0.57]} color="#a59a89" />
        </group>
      );

    case 2:
      return (
        <group>
          {/* Brass trophy */}
          <Box position={[0, -0.46, 0]} scale={[0.77, 0.17, 0.57]} color="#533b2e" />
          <Box position={[0, -0.34, 0]} scale={[0.55, 0.08, 0.42]} color="#c5a367" metalness={0.65} />
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.39, 0.16, 0.7, 20]} />
            <meshStandardMaterial color="#d9b873" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.39, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.09, 20]} />
            <meshStandardMaterial color="#f1d79a" metalness={0.55} roughness={0.3} />
          </mesh>
          <Sphere position={[0, 0.59, 0]} radius={0.17} color="#e9c77e" metalness={0.5} />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.43, 0.12, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <torusGeometry args={[0.20, 0.045, 10, 24]} />
              <meshStandardMaterial color="#d9b873" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      );

    
case 3:
  return (
    <group>
      {/* Small patch of hockey turf */}
      <Box
        position={[0, -0.49, 0]}
        scale={[1.55, 0.10, 0.76]}
        color="#326345"
      />

      {/* Miniature goal behind the keeper */}
      <Box
        position={[-0.66, -0.06, -0.25]}
        scale={[0.045, 0.84, 0.045]}
        color="#f8f2e9"
      />
      <Box
        position={[0.66, -0.06, -0.25]}
        scale={[0.045, 0.84, 0.045]}
        color="#f8f2e9"
      />
      <Box
        position={[0, 0.34, -0.25]}
        scale={[1.36, 0.045, 0.045]}
        color="#f8f2e9"
      />

      {/* Goal net */}
      {[-0.4, -0.2, 0, 0.2, 0.4].map((x) => (
        <Box
          key={`net-v-${x}`}
          position={[x, -0.06, -0.32]}
          scale={[0.012, 0.77, 0.012]}
          color="#d3ddcf"
        />
      ))}
      {[-0.25, -0.05, 0.15].map((y) => (
        <Box
          key={`net-h-${y}`}
          position={[0, y, -0.32]}
          scale={[1.25, 0.012, 0.012]}
          color="#d3ddcf"
        />
      ))}

      {/* Goalkeeper torso — red Wisconsin colors */}
      <Box
        position={[0, -0.01, 0.13]}
        scale={[0.46, 0.42, 0.27]}
        color="#b63742"
      />

      {/* Helmet */}
      <Sphere
        position={[0, 0.37, 0.13]}
        radius={0.19}
        color="#e9e8df"
      />

      {/* Face cage */}
      <Box
        position={[0, 0.35, 0.30]}
        scale={[0.26, 0.14, 0.035]}
        color="#323536"
      />

      {/* Helmet cage bars */}
      {[-0.08, 0, 0.08].map((x) => (
        <Box
          key={`cage-${x}`}
          position={[x, 0.35, 0.33]}
          scale={[0.013, 0.15, 0.013]}
          color="#bfc6c4"
        />
      ))}

      {/* Arms */}
      {[-0.29, 0.29].map((x) => (
        <Box
          key={`arm-${x}`}
          position={[x, -0.08, 0.14]}
          scale={[0.17, 0.35, 0.22]}
          color="#b63742"
        />
      ))}

      {/* Black goalkeeper leg pads */}
      {[-0.15, 0.15].map((x) => (
        <group key={`pad-${x}`}>
          <Box
            position={[x, -0.33, 0.16]}
            scale={[0.23, 0.38, 0.27]}
            color="#25292a"
          />
          <Box
            position={[x, -0.22, 0.315]}
            scale={[0.15, 0.025, 0.015]}
            color="#d2d0c9"
          />
        </group>
      ))}

      {/* Hooked field hockey stick */}
      <mesh
        position={[0.46, -0.10, 0.35]}
        rotation={[0, 0, -0.45]}
        castShadow
      >
        <cylinderGeometry args={[0.025, 0.035, 0.84, 10]} />
        <meshStandardMaterial color="#e6d7bc" />
      </mesh>

      <Box
        position={[0.64, -0.46, 0.35]}
        scale={[0.22, 0.055, 0.08]}
        color="#292929"
      />

      {/* White hockey ball */}
      <Sphere
        position={[-0.51, -0.36, 0.28]}
        radius={0.09}
        color="#fdfcf9"
      />
    </group>
  );


    case 4:
      return (
        <group>
          {/* Vintage suitcase */}
          <Box position={[0, -0.04, 0]} scale={[1, 0.81, 0.46]} color="#a56f50" />
          <Box position={[0, -0.04, 0.24]} scale={[0.94, 0.75, 0.04]} color="#bd8962" />
          {[-0.33, 0.33].map((x) => (
            <Box key={x} position={[x, -0.04, 0.28]} scale={[0.07, 0.78, 0.045]} color="#e8c48f" metalness={0.3} />
          ))}
          <Box position={[0, 0.45, 0]} scale={[0.32, 0.12, 0.12]} color="#6e4936" />
          <Box position={[0, 0.04, 0.32]} scale={[0.11, 0.12, 0.04]} color="#edcd8d" metalness={0.55} />
        </group>
      );

    default:
      return null;
  }
}

function CabinetExhibit({
  index,
  selected,
  onSelect,
}: {
  index: number;
  selected: boolean;
  onSelect: (index: number) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [x, y, z] = spots[index];

  const active = hovered || selected;

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = '';
  };

  return (
    <group position={[x, y, z]}>
      <Float
        speed={1.5}
        floatIntensity={active ? 0.12 : 0.025}
        rotationIntensity={active ? 0.07 : 0.012}
      >
        <group
          position={[0, active ? 0.07 : 0, 0]}
          scale={active ? 1.09 : 1}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(index);
          }}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <ExhibitModel index={index} />

          {/* Generous invisible click target */}
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[1.65, 1.5, 1.15]} />
            <meshBasicMaterial
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>


      {selected && (
        <pointLight
          position={[0, 0.7, 1.4]}
          intensity={3}
          distance={3.4}
          color="#ffe2ac"
        />
      )}
    </group>
  );
}


function MuseumCorner() {
  const wood = '#bc8855';
  const darkWood = '#805337';
  const sage = '#a4b7a0';
  const brass = '#c5a36d';

  const displays = [
    { x: -2.2, z: -0.85, tall: true, width: 2.5 },
    { x: 1.5, z: -0.85, tall: true, width: 2.5 },
    { x: -2.65, z: 1.0, tall: false, width: 1.8 },
    { x: 0, z: 1.2, tall: false, width: 1.8 },
    { x: 2.6, z: 1.0, tall: false, width: 1.8 },
  ];

  return (
    <group>
      {/* Wooden floor foundation */}
      <Box
        position={[0, -1.96, 0.15]}
        scale={[9.4, 0.28, 6.05]}
        color={darkWood}
      />

      <Box
        position={[0, -1.79, 0.15]}
        scale={[9.05, 0.08, 5.75]}
        color="#d8ab75"
      />

      {/* Individual wooden floorboards */}
      {Array.from({ length: 13 }, (_, index) => (
        <Box
          key={`plank-${index}`}
          position={[
            -4.13 + index * 0.69,
            -1.738,
            0.15,
          ]}
          scale={[0.65, 0.025, 5.68]}
          color={
            index % 3 === 0
              ? '#e6b983'
              : index % 3 === 1
                ? '#d8a46f'
                : '#dfb17d'
          }
        />
      ))}

      
{/* =========================================
    MUSEUM WALLS — CLEAN CORNER CONNECTION
    ========================================= */}

{/* Back wall */}
<Box
  position={[0, 0.55, -2.70]}
  scale={[9.25, 4.8, 0.22]}
  color={sage}
/>

{/* Left wall — extends to the front edge of the floor */}
<Box
  position={[-4.55, 0.55, 0.18]}
  scale={[0.22, 4.8, 6.0]}
  color="#92a98f"
/>

{/* Back wall bottom baseboard */}
<Box
  position={[0, -1.69, -2.51]}
  scale={[9.1, 0.18, 0.15]}
  color={darkWood}
/>

{/* Left wall bottom baseboard */}
<Box
  position={[-4.33, -1.69, 0.18]}
  scale={[0.15, 0.18, 5.96]}
  color={darkWood}
/>

{/* Back wall top trim — starts where left trim ends */}
<Box
  position={[0.16, 2.92, -2.59]}
  scale={[9.10, 0.28, 0.40]}
  color={wood}
/>

{/* Left wall top trim — meets rear trim at 90 degrees */}
<Box
  position={[-4.58, 2.92, 0.18]}
  scale={[0.38, 0.28, 5.94]}
  color={wood}
/>

{/* Right end post — finishes the exposed back wall edge */}
<Box
  position={[4.60, 0.55, -2.55]}
  scale={[0.12, 4.65, 0.20]}
  color="#92a98f"
/>


      {/* Decorative panel lines on the back wall */}
      {[-3.2, 0, 3.2].map((x) => (
        <Box
          key={`wall-panel-${x}`}
          position={[x, 1.08, -2.57]}
          scale={[0.055, 2.65, 0.045]}
          color="#8da58b"
        />
      ))}

      {/* Small wall-mounted exhibition sign */}
      <Box
        position={[0, 2.30, -2.48]}
        scale={[2.10, 0.43, 0.12]}
        color={darkWood}
      />

      <Box
        position={[0, 2.30, -2.40]}
        scale={[1.92, 0.30, 0.035]}
        color="#e9d8b7"
      />

      {/* Five individual wooden exhibition plinths */}
      {displays.map((display, index) => {
        const height = display.tall ? 1.24 : 0.52;

        const top = display.tall ? -0.55 : -1.40;

        const centerY = top - height / 2;

        return (
          <group key={`display-${index}`}>
            <Box
              position={[display.x, centerY, display.z]}
              scale={[display.width, height, 1.55]}
              color={
                index % 2 === 0
                  ? '#b98555'
                  : '#c39360'
              }
            />

            {/* Lighter top surface */}
            <Box
              position={[
                display.x,
                top + 0.045,
                display.z,
              ]}
              scale={[
                display.width + 0.12,
                0.09,
                1.67,
              ]}
              color="#e4b77f"
            />

            {/* Dark wood lower border */}
            <Box
              position={[
                display.x,
                -1.72,
                display.z + 0.68,
              ]}
              scale={[
                display.width + 0.06,
                0.075,
                0.10,
              ]}
              color={darkWood}
            />

            {/* Small brass plaque on front */}
            <Box
              position={[
                display.x,
                centerY,
                display.z + 0.80,
              ]}
              scale={[0.55, 0.22, 0.025]}
              color={brass}
              metalness={0.5}
              roughness={0.4}
            />
          </group>
        );
      })}

      {/* Decorative potted plant in back corner */}
      <group position={[3.72, -1.62, -1.58]} scale={0.82}>
        <mesh castShadow receiveShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 0.3, 14]} />
          <meshStandardMaterial color="#eadac4" roughness={0.9} />
        </mesh>

        {[
          [-0.14, 0.34, 0],
          [0.16, 0.43, 0.03],
          [0, 0.58, -0.12],
          [-0.06, 0.48, 0.15],
        ].map(([x, y, z], index) => (
          <mesh
            key={`leaf-${index}`}
            position={[x, y, z]}
            rotation={[0.2, index * 0.8, -0.3]}
            castShadow
          >
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? '#638567' : '#7a9a76'}
            />
          </mesh>
        ))}
      </group>

      {/* Warm interior accent lighting */}
      <pointLight
        position={[-2.5, 2.1, 0.4]}
        intensity={1.5}
        distance={7}
        color="#ffe0b2"
      />

      <pointLight
        position={[2.7, 2.1, 0.4]}
        intensity={1.5}
        distance={7}
        color="#ffe0b2"
      />
    </group>
  );
}



function ResponsiveCamera() {
  const { size, camera } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      camera.zoom = Math.min(
        size.width / 13.5,
        size.height / 10.5
      );

      camera.updateProjectionMatrix();
    }
  }, [size.width, size.height, camera]);

  return null;
}


function Scene({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <>
      <color attach="background" args={['#e9e1d4']} />

      <ambientLight intensity={0.9} />

        <hemisphereLight
          args={["#fff0dd", "#9f9186", 1.0]}
        />

        <directionalLight
          position={[-4, 9, 6]}
          intensity={1.7}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0002}
        />
      <directionalLight
        position={[5, 3, 4]}
        intensity={0.65}
        color="#ffe6c7"
      />

      <MuseumCorner />

      {spots.map((_, index) => (
        <CabinetExhibit
          key={index}
          index={index}
          selected={selected === index}
          onSelect={onSelect}
        />
      ))}

      <ResponsiveCamera />

      
        <OrbitControls
          target={[0, -0.25, 0]}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          minAzimuthAngle={0.35}
          maxAzimuthAngle={0.82}
          minPolarAngle={0.92}
          maxPolarAngle={1.42}
        />

    </>
  );
}

export default function MemoryCabinet() {
  const [selected, setSelected] = useState<number | null>(null);

const requestedIndex = selected ?? 0;

const activeIndex =
  requestedIndex >= 0 &&
  requestedIndex < exhibitDetails.length &&
  requestedIndex < carouselCards.length
    ? requestedIndex
    : 0;

const detail = exhibitDetails[activeIndex];
const card = carouselCards[activeIndex];

  return (
    <section
      className="memory-cabinet-section"
      aria-labelledby="memory-cabinet-title"
    >
      <header className="memory-cabinet-heading">
        <p className="now-eyebrow">THE LITTLE WORLD / VOL. 01</p>
        <h2 id="memory-cabinet-title">Little World of Mine</h2>
      </header>

      <div className="memory-cabinet-layout">
        <div className="memory-cabinet-stage">
          <div className="memory-cabinet-canvas">

        <Canvas
            orthographic
            dpr={[1, 2]}
            gl={{ antialias: true }}
            camera={{
              position: [10, 7, 12],
              zoom: 55,
              near: 0.1,
              far: 100,
            }}
            shadows
          >

          <ambientLight intensity={1.5} />

          <directionalLight
            position={[5, 8, 6]}
            intensity={2.5}
            castShadow
          />

          <Suspense fallback={null}>
            <BedroomModel onSelect={setSelected} />
          </Suspense>

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={5}
            maxDistance={25}
          />
        </Canvas>

          </div>

          <div className="memory-cabinet-bottom">
            <p className="memory-cabinet-hint">
              Click around and discover what keeps me busy
            </p>
          </div>
        </div>

        <article className="memory-cabinet-story">
          <div className="memory-cabinet-story-heading">
            <p className="now-eyebrow">
              EXHIBIT {String(activeIndex + 1).padStart(2, '0')}
              {' / '}
              {String(exhibitDetails.length).padStart(2, '0')}
            </p>

            <h3>{detail.name}</h3>
            <p className="memory-cabinet-description">
              {detail.description}
            </p>
          </div>

        <figure
          className={`memory-cabinet-photo${activeIndex === 8 ? ' memory-cabinet-photo--collage' : ''}`}
        >
          {activeIndex === 8 ? (
            <MemoryCollage />
          ) : (
            <img
              key={card.image}
              src={card.image}
              alt={card.label}
              loading="lazy"
            />
          )}
        </figure>

          <div className="memory-cabinet-story-footer">
            <span>{detail.object}</span>
            {activeIndex === 3 && (
              <Link to="/game">
                BEAT THE KEEPER
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
