import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TUNNEL_WIDTH, TUNNEL_HEIGHT, PLAYER_SPEED } from '../types';

// Length of one tunnel segment
const SEGMENT_LENGTH = 20;
// Number of segments to keep visible
const SEGMENT_COUNT = 15;

export const Tunnel: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Create geometries once
  const geometries = useMemo(() => {
    const wallGeo = new THREE.PlaneGeometry(TUNNEL_WIDTH, SEGMENT_LENGTH);
    const floorGeo = new THREE.PlaneGeometry(TUNNEL_WIDTH, SEGMENT_LENGTH);
    // Rotate walls to face inside
    const leftWallGeo = new THREE.PlaneGeometry(SEGMENT_LENGTH, TUNNEL_HEIGHT);
    
    return { wallGeo, floorGeo, leftWallGeo };
  }, []);

  // Material
  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({ 
      color: 0x00ffff, 
      wireframe: true,
      transparent: true,
      opacity: 0.3
    });
  }, []);

  const floorMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0x220033,
      side: THREE.DoubleSide
    });
  }, []);

  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    
    // We move the segments based on camera position to create infinite illusion
    // Calculate which segment index the camera is currently in
    const currentSegmentIndex = Math.floor(-camera.position.z / SEGMENT_LENGTH);
    
    // Position the group to align with the grid
    // Actually, simpler approach: static world, player moves. 
    // We just render segments from (current - 2) to (current + count)
    
    groupRef.current.children.forEach((child, i) => {
        // Recycle logic
        // If a segment is too far behind, move it to the front
        const zPos = child.position.z;
        if (zPos > camera.position.z + SEGMENT_LENGTH * 2) {
             child.position.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
        }
    });
  });

  // Initial generation of segments
  const initialSegments = useMemo(() => {
    const segments = [];
    for (let i = 0; i < SEGMENT_COUNT; i++) {
       segments.push({
         z: -i * SEGMENT_LENGTH,
         key: i
       });
    }
    return segments;
  }, []);

  return (
    <group ref={groupRef}>
      {initialSegments.map((seg) => (
        <group key={seg.key} position={[0, 0, seg.z]}>
            {/* Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -TUNNEL_HEIGHT/2, 0]}>
                <planeGeometry args={[TUNNEL_WIDTH, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="#111" roughness={0.4} metalness={0.8} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -TUNNEL_HEIGHT/2 + 0.01, 0]} material={material}>
                 <planeGeometry args={[TUNNEL_WIDTH, SEGMENT_LENGTH, 4, 4]} />
            </mesh>

            {/* Ceiling */}
             <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, TUNNEL_HEIGHT/2, 0]}>
                <planeGeometry args={[TUNNEL_WIDTH, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="#050505" />
            </mesh>
             <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, TUNNEL_HEIGHT/2 - 0.01, 0]} material={material}>
                 <planeGeometry args={[TUNNEL_WIDTH, SEGMENT_LENGTH, 4, 4]} />
            </mesh>

            {/* Left Wall */}
             <mesh rotation={[0, Math.PI / 2, 0]} position={[-TUNNEL_WIDTH/2, 0, 0]}>
                <planeGeometry args={[SEGMENT_LENGTH, TUNNEL_HEIGHT]} />
                <meshStandardMaterial color="#080808" />
            </mesh>
             <mesh rotation={[0, Math.PI / 2, 0]} position={[-TUNNEL_WIDTH/2 + 0.01, 0, 0]} material={material}>
                 <planeGeometry args={[SEGMENT_LENGTH, TUNNEL_HEIGHT, 4, 4]} />
            </mesh>

            {/* Right Wall */}
             <mesh rotation={[0, -Math.PI / 2, 0]} position={[TUNNEL_WIDTH/2, 0, 0]}>
                <planeGeometry args={[SEGMENT_LENGTH, TUNNEL_HEIGHT]} />
                <meshStandardMaterial color="#080808" />
            </mesh>
             <mesh rotation={[0, -Math.PI / 2, 0]} position={[TUNNEL_WIDTH/2 - 0.01, 0, 0]} material={material}>
                 <planeGeometry args={[SEGMENT_LENGTH, TUNNEL_HEIGHT, 4, 4]} />
            </mesh>
        </group>
      ))}
    </group>
  );
};
