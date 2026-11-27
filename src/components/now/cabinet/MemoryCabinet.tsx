
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { carouselCards } from '../nowData';
import './MemoryCabinet.css';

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
];

const spots: Position[] = [
  [-2.65, 1.28, 0.38],
  [0, 1.28, 0.38],
  [2.65, 1.28, 0.38],
  [-1.35, -1.37, 0.38],
  [1.35, -1.37, 0.38],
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
          <Sphere position={[0.21, -0.15, 0.31]} radius={0.10} color="#e2b7a0" />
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

function CabinetFrame() {
  return (
    <group>
      {/* Deep backing */}
      <Box position={[0, 0, -0.78]} scale={[8.95, 6, 0.19]} color="#684631" />
      <Box position={[0, 0, -0.64]} scale={[8.50, 5.62, 0.09]} color="#aa805c" />

      {/* Two warm inner alcoves */}
      <Box position={[0, 1.22, -0.55]} scale={[8.3, 2.45, 0.06]} color="#c69e74" />
      <Box position={[0, -1.44, -0.55]} scale={[8.3, 2.25, 0.06]} color="#be956e" />

      {/* Cabinet posts */}
      {[-4.38, 4.38].map((x) => (
        <group key={x}>
          <Box position={[x, 0, 0.05]} scale={[0.38, 6.10, 1.4]} color="#68452f" />
          <Box position={[x, 0, 0.78]} scale={[0.10, 6.0, 0.06]} color="#a77b53" />
        </group>
      ))}

      {/* Top, middle and bottom shelves */}
      {[3.02, 0.03, -3.0].map((y) => (
        <group key={y}>
          <Box position={[0, y, 0.17]} scale={[8.95, 0.31, 1.6]} color="#744d34" />
          <Box position={[0, y + 0.105, 0.14]} scale={[8.6, 0.045, 1.47]} color="#bb926b" />
          <Box position={[0, y - 0.04, 0.99]} scale={[8.55, 0.055, 0.07]} color="#c39e71" />
        </group>
      ))}

      {/* Subtle vertical divisions */}
      {[-1.43, 1.43].map((x) => (
        <Box key={x} position={[x, 1.49, -0.32]} scale={[0.09, 2.70, 0.42]} color="#9b724f" />
      ))}

      <Box position={[0, -3.25, -0.20]} scale={[9.30, 0.26, 1.65]} color="#593c2c" />

      {/* Warm shelf illumination */}
      <pointLight position={[-2.7, 2.4, 1.2]} intensity={1.3} distance={5} color="#ffd7a0" />
      <pointLight position={[2.7, 2.4, 1.2]} intensity={1.3} distance={5} color="#ffd7a0" />
      <pointLight position={[0, -0.9, 1.25]} intensity={1.0} distance={5} color="#ffd7a0" />
    </group>
  );
}

function ResponsiveCamera() {
  const { size, camera } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      camera.zoom = Math.min(
        size.width / 10.4,
        size.height / 7.55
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

      <ambientLight intensity={1.7} />
      <directionalLight
        position={[-3, 7, 7]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[5, 3, 4]}
        intensity={0.65}
        color="#ffe6c7"
      />

      <CabinetFrame />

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
        enablePan={false}
        enableZoom={false}
        enableDamping
        minAzimuthAngle={-0.35}
        maxAzimuthAngle={0.35}
        minPolarAngle={Math.PI / 2 - 0.22}
        maxPolarAngle={Math.PI / 2 + 0.22}
      />
    </>
  );
}

export default function MemoryCabinet() {
  const [selected, setSelected] = useState<number | null>(null);

  const activeIndex = selected ?? 0;
  const detail = exhibitDetails[activeIndex];
  const card = carouselCards[activeIndex];

  return (
    <section
      className="memory-cabinet-section"
      aria-labelledby="memory-cabinet-title"
    >
      <header className="memory-cabinet-heading">
        <p className="now-eyebrow">THE LITTLE ARCHIVE / VOL. 01</p>
        <h2 id="memory-cabinet-title">The Curiosity Cabinet</h2>
      </header>

      <div className="memory-cabinet-layout">
        <div className="memory-cabinet-stage">
          <div className="memory-cabinet-canvas">
            <Canvas
              orthographic
              camera={{
                position: [1.8, 1.0, 13],
                zoom: 48,
                near: 0.1,
                far: 100,
              }}
              shadows
              dpr={[1, 1.6]}
              gl={{ antialias: true }}
              fallback={
                <div className="memory-cabinet-fallback">
                  Choose an exhibit below to explore.
                </div>
              }
            >
              <Scene selected={activeIndex} onSelect={setSelected} />
            </Canvas>
          </div>

          <div className="memory-cabinet-bottom">
            <p className="memory-cabinet-hint">
              ✦ PICK SOMETHING UP
            </p>

            <nav
              className="memory-cabinet-choices"
              aria-label="Cabinet exhibits"
            >
              {exhibitDetails.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  className={activeIndex === index ? 'is-selected' : ''}
                  onClick={() => setSelected(index)}
                  aria-pressed={activeIndex === index}
                >
                  {String(index + 1).padStart(2, '0')}
                </button>
              ))}
            </nav>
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

          <figure className="memory-cabinet-photo">
            <img
              key={card.image}
              src={card.image}
              alt={card.label}
              loading="lazy"
            />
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
