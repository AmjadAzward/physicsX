"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as T from "three";
import type { World, Config } from "../simulations/core";
import type { View } from "../lib/files";
function Mesh({
  w,
  c,
  select,
}: {
  w: World;
  c: Config;
  select: (i: number) => void;
}) {
  const mesh = useRef<T.InstancedMesh>(null),
    fabric = useRef<T.PlaneGeometry>(null);
  const temp = useMemo(() => new T.Object3D(), []),
    color = useMemo(() => new T.Color(), []);
  useFrame(() => {
    if (mesh.current) {
      const m = mesh.current;
      m.count = w.b.length;
      w.b.forEach((a, i) => {
        temp.position.set(a.x, a.y, 0);
        temp.scale.setScalar(a.r);
        temp.updateMatrix();
        m.setMatrixAt(i, temp.matrix);
        m.setColorAt(i, color.setHSL((0.54 + i * 0.19) % 1, 0.89, 0.65));
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    if (fabric.current) {
      const geom = fabric.current,
        attr = geom.getAttribute("position");
      w.b.forEach((a, i) => attr.setXYZ(i, a.x, a.y, w.fields.z[i]));
      attr.needsUpdate = true;
      geom.computeVertexNormals();
    }
  });
  return c.lab === "cloth" ? (
    <>
      <mesh
        frustumCulled={false}
        castShadow
        receiveShadow
        onPointerDown={(e) => {
          w.drag = e.face?.a;
        }}
        onPointerMove={(e) => {
          if (e.buttons && w.drag !== undefined) {
            const a = w.b[w.drag];
            a.x = e.point.x;
            a.y = e.point.y;
            w.fields.z[w.drag] = e.point.z;
          }
        }}
        onPointerUp={() => {
          w.drag = undefined;
        }}
        onPointerOut={() => {
          w.drag = undefined;
        }}
      >
        <planeGeometry
          ref={fabric}
          args={[4, 4, c.p.resolution - 1, c.p.resolution - 1]}
        />
        <meshStandardMaterial
          color="#a58afa"
          side={T.DoubleSide}
          wireframe={!!c.p.wireframe}
        />
      </mesh>
      {!!c.p.sphere && (
        <mesh receiveShadow>
          <sphereGeometry args={[1, 40, 32]} />
          <meshStandardMaterial color="#386bb2" />
        </mesh>
      )}
      <mesh
        receiveShadow
        position={[0, -2.63, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#122037" />
      </mesh>
    </>
  ) : (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 1200]}
      frustumCulled={false}
      onClick={(e) => select(e.instanceId ?? 0)}
    >
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial />
    </instancedMesh>
  );
}
export default function Scene({
  w,
  c,
  v,
  select,
}: {
  w: World;
  c: Config;
  v: View;
  select: (i: number) => void;
}) {
  return (
    <Canvas
      key={String(v.ortho) + v.antialias}
      gl={{ preserveDrawingBuffer: true, antialias: v.antialias }}
      dpr={v.quality === "Low" ? 1 : [1, 2]}
      shadows={v.shadows}
      orthographic={v.ortho}
      camera={{ position: [1, 2, 9], zoom: v.ortho ? 62 : 1, fov: 45 }}
      fallback={<p>WebGL unavailable. Switch to 2D.</p>}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 4]} intensity={3} castShadow />
      {v.grid && (
        <gridHelper
          args={[12, 24, "#374f74", "#1c304a"]}
          position={[0, -2.6, 0]}
        />
      )}
      <Mesh w={w} c={c} select={select} />
      <OrbitControls
        makeDefault
        enableDamping
        minDistance={1}
        maxDistance={80}
      />
    </Canvas>
  );
}
