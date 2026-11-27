
/* src/components/now/cabinet/MemoryCabinet.tsx */

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { carouselCards } from '../nowData';
import './MemoryCabinet.css';

const exhibits = [
  { x: -2.65, y: 1.12, color: '#8b4545' },
  { x: 0, y: 1.12, color: '#648477' },
  { x: 2.65, y: 1.12, color: '#c4a856' },
  { x: -1.35, y: -1.48, color: '#9d675c' },
  { x: 1.35, y: -1.48, color: '#7a879a' },
];

function WoodenBox({
  position,
  scale,
  color = '#916a4c',
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={position} receiveShadow castShadow>
      <boxGeometry args={scale} />
      <meshStandardMaterial
        color={color}
        roughness={0.85}
      />
    </mesh>
  );
}

function MiniObject({
  index,
  selected,
  onSelect,
}: {
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const exhibit = exhibits[index];

  return (
    <group position={[exhibit.x, exhibit.y, 0.25]}>
      <Float
        speed={selected ? 2 : 1.1}
        rotationIntensity={selected ? 0.12 : 0.03}
        floatIntensity={selected ? 0.2 : 0.06}
      >
        <group
          onClick={(event) => {
            event.stopPropagation();
            onSelect();
          }}
          scale={selected ? 1.12 : 1}
        >
          {/* Career: miniature computer */}
          {index === 0 && (
            <group>
              <WoodenBox
                position={[0, -0.3, 0]}
                scale={[1.1, 0.08, 0.62]}
                color="#bbb8b0"
              />
              <WoodenBox
                position={[0, 0.08, -0.2]}
                scale={[1.05, 0.7, 0.1]}
                color="#3b4142"
              />
              <WoodenBox
                position={[0, 0.08, -0.135]}
                scale={[0.87, 0.53, 0.025]}
                color="#6e9f92"
              />
            </group>
          )}

          {/* Research: little robot */}
          {index === 1 && (
            <group>
              <mesh position={[0, 0.03, 0]} castShadow>
                <capsuleGeometry args={[0.35, 0.45, 5, 12]} />
                <meshStandardMaterial color="#e1dfd6" />
              </mesh>
              <mesh position={[0, 0.49, 0.05]} castShadow>
                <sphereGeometry args={[0.3, 20, 16]} />
                <meshStandardMaterial color="#d6d9d4" />
              </mesh>
              {[-0.13, 0.13].map((x) => (
                <mesh key={x} position={[x, 0.53, 0.325]}>
                  <sphereGeometry args={[0.045, 12, 12]} />
                  <meshStandardMaterial color="#384e58" />
                </mesh>
              ))}
            </group>
          )}

          {/* Leadership: a small trophy */}
          {index === 2 && (
            <group>
              <mesh position={[0, 0.14, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.36, 0.65, 10]} />
                <meshStandardMaterial
                  color="#d5b66c"
                  metalness={0.5}
                  roughness={0.4}
                />
              </mesh>
              <WoodenBox
                position={[0, -0.32, 0]}
                scale={[0.65, 0.13, 0.48]}
                color="#694732"
              />
              <mesh position={[0, 0.52, 0]}>
                <sphereGeometry args={[0.15, 16, 12]} />
                <meshStandardMaterial color="#f0d38a" />
              </mesh>
            </group>
          )}

          {/* Sports: a ball and small goal */}
          {index === 3 && (
            <group>
              <mesh position={[0, -0.15, 0.2]} castShadow>
                <sphereGeometry args={[0.4, 24, 16]} />
                <meshStandardMaterial color="#eee9df" />
              </mesh>
              <mesh position={[0, -0.15, 0.2]}>
                <torusGeometry args={[0.3, 0.025, 8, 24]} />
                <meshStandardMaterial color="#8b4545" />
              </mesh>
              <WoodenBox
                position={[0, 0.3, -0.2]}
                scale={[1, 0.07, 0.07]}
                color="#eee9df"
              />
              {[-0.48, 0.48].map((x) => (
                <WoodenBox
                  key={x}
                  position={[x, -0.05, -0.2]}
                  scale={[0.06, 0.75, 0.06]}
                  color="#eee9df"
                />
              ))}
            </group>
          )}

          {/* Travel: miniature suitcase */}
          {index === 4 && (
            <group>
              <WoodenBox
                position={[0, 0, 0]}
                scale={[0.88, 0.75, 0.4]}
                color="#a57357"
              />
              <mesh position={[0, 0.47, 0]}>
                <torusGeometry
                  args={[0.15, 0.045, 8, 16, Math.PI]}
                />
                <meshStandardMaterial color="#e3c692" />
              </mesh>
              {[-0.25, 0.25].map((x) => (
                <WoodenBox
                  key={x}
                  position={[x, 0, 0.22]}
                  scale={[0.06, 0.73, 0.03]}
                  color="#e8c38b"
                />
              ))}
            </group>
          )}

          {/* Larger invisible hit area, including for touch */}
          <mesh>
            <boxGeometry args={[1.45, 1.45, 1.1]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function CabinetScene({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <>
      <color attach="background" args={['#eee5d6']} />

      <ambientLight intensity={1.6} />
      <directionalLight
        position={[3, 7, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        position={[-3, 2, 3]}
        color="#ffdb9c"
        intensity={2}
      />

      <group>
        {/* Cabinet back */}
        <WoodenBox
          position={[0, 0, -0.65]}
          scale={[8.6, 5.65, 0.2]}
          color="#b18b68"
        />

        {/* Cabinet structure */}
        {[-4.25, 4.25].map((x) => (
          <WoodenBox
            key={x}
            position={[x, 0, 0]}
            scale={[0.28, 5.9, 1.35]}
            color="#785136"
          />
        ))}

        {[2.87, 0, -2.87].map((y) => (
          <WoodenBox
            key={y}
            position={[0, y, 0.08]}
            scale={[8.7, 0.27, 1.35]}
            color="#785136"
          />
        ))}

        {exhibits.map((_, index) => (
          <MiniObject
            key={carouselCards[index].id}
            index={index}
            selected={selected === index}
            onSelect={() => onSelect(index)}
          />
        ))}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        minAzimuthAngle={-0.18}
        maxAzimuthAngle={0.18}
        minPolarAngle={Math.PI / 2 - 0.14}
        maxPolarAngle={Math.PI / 2 + 0.14}
      />
    </>
  );
}

export default function MemoryCabinet() {
  const [selected, setSelected] = useState(0);
  const card = carouselCards[selected];

  return (
    <section
      className="memory-cabinet-section"
      aria-labelledby="cabinet-title"
    >
      <header className="memory-cabinet-heading">
        <p className="now-eyebrow">
          THE LITTLE ARCHIVE / VOL. 01
        </p>
        <h2 id="cabinet-title">The Curiosity Cabinet</h2>
        <p>
          A few little things, and the stories behind them.
          Pick something to explore.
        </p>
      </header>

      <div className="memory-cabinet-layout">
        <div className="memory-cabinet-stage">
          <div className="memory-cabinet-canvas">
            <Canvas
              orthographic
              camera={{
                position: [0, 0.6, 12],
                zoom: 48,
                near: 0.1,
                far: 100,
              }}
              shadows
              dpr={[1, 1.75]}
              gl={{ antialias: true }}
            >
              <CabinetScene
                selected={selected}
                onSelect={setSelected}
              />
            </Canvas>
          </div>

          <p className="memory-cabinet-hint">
            CLICK AN OBJECT OR CHOOSE AN EXHIBIT BELOW
          </p>

          <div
            className="memory-cabinet-choices"
            aria-label="Choose a cabinet exhibit"
          >
            {carouselCards.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={selected === index ? 'is-selected' : ''}
                onClick={() => setSelected(index)}
                aria-pressed={selected === index}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <article className="memory-cabinet-story">
          <p className="now-eyebrow">
            EXHIBIT {String(selected + 1).padStart(2, '0')}
            {' / '}
            {String(carouselCards.length).padStart(2, '0')}
          </p>

          <h3>{card.label}</h3>

          <p className="memory-cabinet-description">
            {card.content}
          </p>

          <figure className="memory-cabinet-photo">
            <img src={card.image} alt={card.label} />
          </figure>

          <p className="memory-cabinet-caption">
            A LITTLE PIECE OF LIFE LATELY
          </p>
        </article>
      </div>
    </section>
  );
}
