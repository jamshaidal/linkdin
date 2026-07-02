import { Canvas, ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Float, Sparkles, Text } from "@react-three/drei";
import gsap from "gsap";
import {
  AdditiveBlending,
  BackSide,
  Color,
  Group,
  MathUtils,
  Mesh,
  TextureLoader,
  Vector3
} from "three";
import { memo, useEffect, useMemo, useRef } from "react";

const logoUrl = "/assets/pioneers-logo.svg";

type LetterSpec = {
  char: string;
  x: number;
  y: number;
  order: number;
  line: number;
};

function smooth(value: number) {
  const clamped = MathUtils.clamp(value, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function makeLetterLine(text: string, y: number, line: number, orderOffset: number): LetterSpec[] {
  const widths = [...text].map((char) => {
    if (char === " ") return 0.3;
    if (char === "I" || char === "1") return 0.16;
    if (char === "&") return 0.32;
    return 0.24;
  });
  const total = widths.reduce((sum, width) => sum + width, 0);
  let cursor = -total / 2;
  let order = orderOffset;

  return [...text].flatMap((char, index) => {
    const width = widths[index];
    const x = cursor + width / 2;
    cursor += width;

    if (char === " ") {
      order += 2;
      return [];
    }

    const spec = { char, x, y, order, line };
    order += 1;
    return [spec];
  });
}

function CameraDirector() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0.42, 7.6);

    const timeline = gsap.timeline({ defaults: { ease: "power3.inOut" } });
    timeline
      .to(camera.position, { y: 0.68, z: 5.9, duration: 1.25 }, 0.15)
      .to(camera.position, { x: -2.8, y: 0.92, z: 5.05, duration: 1.55 }, 2.15)
      .to(camera.position, { x: 2.35, y: 0.8, z: 4.85, duration: 2.9 }, 3.7)
      .to(camera.position, { x: 0, y: 0.58, z: 5.55, duration: 1.45 }, 7.2);

    return () => {
      timeline.kill();
    };
  }, [camera]);

  useFrame(() => {
    camera.lookAt(0, 0.34, 0);
  });

  return null;
}

function LogoEmblem() {
  const texture = useLoader(TextureLoader, logoUrl);
  const group = useRef<Group>(null);
  const rim = useRef<Mesh>(null);

  useEffect(() => {
    if (!group.current) return;

    group.current.scale.set(0.08, 0.08, 0.08);
    group.current.position.set(0, 0.12, 1.05);

    const timeline = gsap.timeline({ defaults: { ease: "expo.out" } });
    timeline
      .to(group.current.scale, { x: 2.55, y: 2.55, z: 2.55, duration: 1.15 }, 0.2)
      .to(group.current.rotation, { z: Math.PI * 2, duration: 1.25 }, 0.2)
      .to(group.current.position, { y: 2.18, z: -0.2, duration: 1.25 }, 1.35)
      .to(group.current.scale, { x: 0.68, y: 0.68, z: 0.68, duration: 1.25 }, 1.35);

    return () => {
      timeline.kill();
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.65) * 0.08;
    }
    if (rim.current) {
      rim.current.rotation.z = t * 0.16;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={rim} position={[0, 0, -0.035]}>
        <torusGeometry args={[0.79, 0.018, 16, 128]} />
        <meshStandardMaterial
          color="#ffe19c"
          emissive="#d6a03d"
          emissiveIntensity={0.65}
          metalness={0.65}
          roughness={0.24}
        />
      </mesh>
      <mesh>
        <planeGeometry args={[1.5, 1.5]} />
        <meshStandardMaterial
          map={texture}
          transparent
          roughness={0.2}
          metalness={0.18}
          emissive="#fff1c7"
          emissiveIntensity={0.2}
        />
      </mesh>
      <pointLight color="#ffd88a" intensity={2.15} distance={4} position={[0, 0, 1]} />
    </group>
  );
}

function AnimatedLetter({ spec }: { spec: LetterSpec }) {
  const ref = useRef<any>(null);
  const start = 3.05 + spec.order * 0.075;
  const fromX = spec.line === 0 ? -4.8 : 4.8;
  const fromZ = spec.line === 0 ? -1.15 : 1.15;

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    const enter = smooth((elapsed - start) / 0.86);
    const settleDrop = smooth((elapsed - 7.65) / 1.05) * -0.42;
    const pulse = Math.sin(elapsed * 2.7 + spec.order) * 0.018;

    if (!ref.current) return;

    ref.current.position.x = MathUtils.lerp(fromX, spec.x, enter);
    ref.current.position.y = spec.y + settleDrop + pulse * enter;
    ref.current.position.z = MathUtils.lerp(fromZ, 0, enter);
    ref.current.rotation.y = MathUtils.lerp(spec.line === 0 ? -1.22 : 1.22, 0, enter);
    ref.current.rotation.x = MathUtils.lerp(0.34, 0, enter);

    const material = ref.current.material;
    if (material) {
      material.opacity = MathUtils.clamp(enter, 0, 1);
      material.emissiveIntensity = 0.18 + enter * 0.46;
    }
  });

  return (
    <Text ref={ref} fontSize={0.34} anchorX="center" anchorY="middle" fontWeight={800}>
      {spec.char}
      <meshStandardMaterial
        color={spec.line === 0 ? "#fff0bd" : "#e9fff6"}
        emissive={spec.line === 0 ? "#b9732c" : "#238c76"}
        emissiveIntensity={0.1}
        transparent
        opacity={0}
        metalness={0.18}
        roughness={0.31}
      />
    </Text>
  );
}

function SchoolName() {
  const letters = useMemo(
    () => [
      ...makeLetterLine("PIONEERS PRIDE SCIENCE", 0.38, 0, 0),
      ...makeLetterLine("SCHOOL & COLLEGE", -0.08, 1, 25)
    ],
    []
  );

  return (
    <group position={[0, -0.08, 0.08]}>
      {letters.map((letter) => (
        <AnimatedLetter
          key={`${letter.char}-${letter.order}-${letter.line}`}
          spec={letter}
        />
      ))}
    </group>
  );
}

function GoldenCrescent() {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.35) * 0.08;
    ref.current.position.y = 0.92 + Math.sin(clock.elapsedTime * 0.5) * 0.035;
  });

  return (
    <group ref={ref} position={[2.75, 0.92, -1.1]} rotation={[0, -0.55, -0.08]}>
      <mesh>
        <torusGeometry args={[0.62, 0.035, 24, 96, Math.PI * 1.45]} />
        <meshStandardMaterial
          color="#ffe7a8"
          emissive="#c9872f"
          emissiveIntensity={0.48}
          metalness={0.72}
          roughness={0.2}
        />
      </mesh>
      <pointLight color="#ffd37c" intensity={1.45} distance={3.4} position={[0.1, 0.15, 0.35]} />
    </group>
  );
}

function Lantern({ x, z, delay }: { x: number; z: number; delay: number }) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = 1.32 + Math.sin(clock.elapsedTime * 0.85 + delay) * 0.08;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.55 + delay) * 0.16;
  });

  return (
    <Float speed={1.3} rotationIntensity={0.18} floatIntensity={0.18}>
      <group ref={ref} position={[x, 1.32, z]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.18, 0.48, 8]} />
          <meshStandardMaterial
            color="#732f3a"
            emissive="#33141a"
            metalness={0.42}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.13, 18, 18]} />
          <meshBasicMaterial color="#ffd98b" transparent opacity={0.72} />
        </mesh>
        <pointLight color="#ffcf7a" intensity={1.45} distance={2.5} />
      </group>
    </Float>
  );
}

function AtmosphericPanels() {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.16) * 0.05;
    }
  });

  return (
    <group ref={group}>
      {[
        [-2.9, -0.35, -1.5, "#0f6f61", 0.18],
        [3.15, -0.12, -1.65, "#7b2632", 0.16],
        [0, -0.78, -1.95, "#c5923c", 0.1]
      ].map(([x, y, z, color, opacity], index) => (
        <mesh key={index} position={[x as number, y as number, z as number]} rotation={[0.1, 0, 0]}>
          <planeGeometry args={[2.35, 1.65]} />
          <meshBasicMaterial
            color={color as string}
            transparent
            opacity={opacity as number}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function ReflectiveFloor() {
  const ref = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.08) * 0.012;
    }
  });

  return (
    <mesh ref={ref} position={[0, -1.12, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[6.4, 96]} />
      <meshStandardMaterial
        color="#101612"
        emissive="#04241e"
        emissiveIntensity={0.34}
        metalness={0.48}
        roughness={0.2}
        transparent
        opacity={0.78}
      />
    </mesh>
  );
}

function WorldDome() {
  return (
    <mesh>
      <sphereGeometry args={[12, 48, 48]} />
      <meshBasicMaterial color={new Color("#070807")} side={BackSide} />
    </mesh>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.34} />
      <directionalLight color="#fff3d1" intensity={1.9} position={[4.5, 4.8, 5.5]} castShadow />
      <spotLight
        color="#60d3bd"
        intensity={3.6}
        angle={0.28}
        penumbra={0.65}
        distance={8}
        position={[-3.8, 3.2, 4.4]}
      />
      <spotLight
        color="#ffbf74"
        intensity={2.8}
        angle={0.36}
        penumbra={0.75}
        distance={8}
        position={[3.8, 2.8, 3.6]}
      />
    </>
  );
}

function PointerGlow() {
  const target = useRef(new Vector3(0, 0, 0));
  const light = useRef<any>(null);

  function onPointerMove(event: ThreeEvent<PointerEvent>) {
    target.current.set(event.point.x * 0.25, event.point.y * 0.18 + 0.7, 2.3);
  }

  useFrame(() => {
    if (!light.current) return;
    light.current.position.lerp(target.current, 0.06);
  });

  return (
    <group onPointerMove={onPointerMove}>
      <pointLight ref={light} color="#ffffff" intensity={0.82} distance={3.6} position={[0, 0.7, 2.3]} />
    </group>
  );
}

function SceneContent() {
  return (
    <>
      <color attach="background" args={["#070807"]} />
      <fog attach="fog" args={["#070807", 6, 15]} />
      <CameraDirector />
      <SceneLights />
      <PointerGlow />
      <WorldDome />
      <Sparkles
        count={165}
        scale={[7.5, 3.2, 4.4]}
        position={[0, 0.45, -1.25]}
        color="#ffe8a7"
        size={2.3}
        speed={0.22}
        opacity={0.54}
      />
      <AtmosphericPanels />
      <ReflectiveFloor />
      <LogoEmblem />
      <SchoolName />
      <GoldenCrescent />
      <Lantern x={-2.6} z={-1.2} delay={0.1} />
      <Lantern x={2.55} z={-1.35} delay={1.2} />
    </>
  );
}

const CinematicCanvas = memo(function CinematicCanvas() {
  return (
    <Canvas
      className="three-canvas"
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor("#070807", 1);
        scene.background = new Color("#070807");
      }}
      camera={{ position: [0, 0.42, 7.6], fov: 42, near: 0.1, far: 40 }}
    >
      <SceneContent />
    </Canvas>
  );
});

export default CinematicCanvas;
