import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Instance, Instances } from '@react-three/drei';
import { useGameStore } from '../store';
import { 
    TUNNEL_WIDTH, 
    TUNNEL_HEIGHT, 
    PLAYER_SPEED, 
    BULLET_SPEED, 
    SPAWN_DISTANCE,
    Bullet,
    Enemy
} from '../types';
import { soundManager } from './SoundManager';
import { v4 as uuidv4 } from 'uuid';

export const WorldLogic: React.FC = () => {
    const { gameState, addScore, endGame, takeDamage, health } = useGameStore();
    const { camera } = useThree();
    
    // Refs for state that changes every frame (avoiding React state for perf)
    const bulletsRef = useRef<Bullet[]>([]);
    const enemiesRef = useRef<Enemy[]>([]);
    const lastShotTime = useRef(0);
    const nextSpawnZ = useRef(-50); // Start spawning enemies at z = -50
    
    // Force re-render only when strictly necessary (e.g. adding removing instances visuals)
    // Actually, using <Instances> and updating refs is better, but for adding/removing items,
    // we need React state or a sophisticated object pool.
    // For this demo, let's use React state for the arrays of IDs, but refs for positions.
    // Optimization: Since we are creating/destroying rapidly, object pooling is ideal. 
    // However, to keep code concise, we'll use a functional React approach with frequent updates but simple logic.
    // We will update the *positions* imperatively in useFrame, and manage *existence* in state.
    
    const [bulletIds, setBulletIds] = useState<string[]>([]);
    const [enemyIds, setEnemyIds] = useState<Enemy[]>([]);

    // We need to keep the refs in sync with the state or vice-versa.
    // Let's rely on the refs as the source of truth for physics, and sync state for rendering.
    
    // Actually, the best way with R3F for dynamic counts is to map state to components.
    // Let's stick to state for existence.
    
    useEffect(() => {
        if (gameState === 'MENU') {
            bulletsRef.current = [];
            enemiesRef.current = [];
            nextSpawnZ.current = -50;
            setBulletIds([]);
            setEnemyIds([]);
            camera.position.set(0, 0, 0);
            camera.rotation.set(0, 0, 0);
        }
    }, [gameState, camera]);

    // Input handling for shooting
    useEffect(() => {
        const handleMouseDown = () => {
            if (gameState !== 'PLAYING') return;
            
            const now = performance.now();
            if (now - lastShotTime.current > 150) { // Fire rate limit
                lastShotTime.current = now;
                soundManager.playShoot();
                
                // Spawn bullet
                const direction = new THREE.Vector3(0, 0, -1);
                direction.applyQuaternion(camera.quaternion);
                
                const newBullet: Bullet = {
                    id: uuidv4(),
                    position: camera.position.clone().add(direction.multiplyScalar(2)), // Start slightly ahead
                    velocity: direction.normalize().multiplyScalar(BULLET_SPEED),
                    active: true
                };
                
                bulletsRef.current.push(newBullet);
                setBulletIds(prev => [...prev, newBullet.id]);
            }
        };

        window.addEventListener('mousedown', handleMouseDown);
        return () => window.removeEventListener('mousedown', handleMouseDown);
    }, [gameState, camera]);

    useFrame((state, delta) => {
        if (gameState !== 'PLAYING') return;

        // 1. Move Player
        // To prevent floating point errors in a real game, we'd move the world. 
        // Here, we move the camera.
        camera.position.z -= PLAYER_SPEED * delta;
        
        // 2. Spawn Enemies
        // Spawn ahead of the player
        if (camera.position.z - SPAWN_DISTANCE < nextSpawnZ.current) {
            const z = nextSpawnZ.current;
            const x = (Math.random() - 0.5) * (TUNNEL_WIDTH - 2);
            const y = (Math.random() - 0.5) * (TUNNEL_HEIGHT - 2);
            
            const newEnemy: Enemy = {
                id: uuidv4(),
                position: new THREE.Vector3(x, y, z),
                active: true,
                type: Math.random() > 0.7 ? 'moving' : 'static'
            };
            
            enemiesRef.current.push(newEnemy);
            setEnemyIds(prev => [...prev, newEnemy]);
            
            // Decrease spawn interval slightly over distance for difficulty?
            // Fixed interval for now
            nextSpawnZ.current -= (20 + Math.random() * 20); 
        }

        // 3. Update Bullets
        bulletsRef.current.forEach(b => {
            if (!b.active) return;
            // Update position
            b.position.add(b.velocity.clone().multiplyScalar(delta));
            
            // Cleanup distance
            if (b.position.distanceTo(camera.position) > SPAWN_DISTANCE + 50) {
                b.active = false;
            }
        });

        // 4. Update Enemies
        enemiesRef.current.forEach(e => {
            if (!e.active) return;
            
            // Move moving enemies
            if (e.type === 'moving') {
                e.position.x += Math.sin(state.clock.elapsedTime * 2 + parseFloat(e.id.charCodeAt(0).toString())) * delta * 2;
                // Clamp to tunnel
                e.position.x = THREE.MathUtils.clamp(e.position.x, -(TUNNEL_WIDTH/2 - 1), (TUNNEL_WIDTH/2 - 1));
            }
            
            // Check collision with player
            // Simple box/sphere check. Player is effectively a point with radius ~1
            if (e.position.distanceTo(camera.position) < 1.5) {
                e.active = false;
                takeDamage(20);
                soundManager.playExplosion();
                if (health <= 20) { // Since we just took 20
                     endGame();
                }
            }
            
            // Cleanup passed enemies
            if (e.position.z > camera.position.z + 10) {
                e.active = false;
            }
        });

        // 5. Collision Detection (Bullet vs Enemy)
        // O(N*M) is fine here
        bulletsRef.current.forEach(b => {
            if (!b.active) return;
            
            enemiesRef.current.forEach(e => {
                if (!e.active) return;
                
                // Hit radius
                if (b.position.distanceTo(e.position) < 1.5) {
                    b.active = false;
                    e.active = false;
                    addScore(100);
                    soundManager.playHit();
                }
            });
        });

        // 6. Sync cleanup to state occasionally or just filter active for rendering
        // For smoother rendering, we only update React state if an object died to remove it from DOM
        // To avoid rapid re-renders, we can just let them exist but invisible? 
        // No, let's just reconcile occasionally or when things die.
        
        const deadBullets = bulletsRef.current.filter(b => !b.active).length;
        const activeBullets = bulletsRef.current.filter(b => b.active);
        
        if (deadBullets > 0) {
             bulletsRef.current = activeBullets;
             setBulletIds(activeBullets.map(b => b.id));
        }
        
        const deadEnemies = enemiesRef.current.filter(e => !e.active).length;
        const activeEnemies = enemiesRef.current.filter(e => e.active);
        
        if (deadEnemies > 0) {
            enemiesRef.current = activeEnemies;
            setEnemyIds(activeEnemies);
        }
    });

    return (
        <>
            <Instances range={1000} limit={1000}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshBasicMaterial color="yellow" />
                {bulletIds.map((id, i) => {
                   const bullet = bulletsRef.current.find(b => b.id === id);
                   if (!bullet) return null;
                   return <BulletInstance key={id} bullet={bullet} />;
                })}
            </Instances>

            {/* Enemies rendered individually to allow different types/animations easier */}
            {enemyIds.map((enemy) => (
                <EnemyMesh key={enemy.id} enemy={enemy} />
            ))}
        </>
    );
};

const BulletInstance: React.FC<{ bullet: Bullet }> = ({ bullet }) => {
    const ref = useRef<THREE.Group>(null);
    useFrame(() => {
        if (ref.current) {
            ref.current.position.copy(bullet.position);
        }
    });
    return (
        <group ref={ref}>
             <Instance />
        </group>
    );
}

const EnemyMesh: React.FC<{ enemy: Enemy }> = ({ enemy }) => {
    const ref = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (ref.current) {
             // Sync position from the logic ref
             const logicEnemy = enemy; // In a real app we'd look up by ID from the ref array
             ref.current.position.copy(logicEnemy.position);
             
             // Local animation
             ref.current.rotation.x += 0.02;
             ref.current.rotation.y += 0.03;
        }
    });

    return (
        <mesh ref={ref} position={enemy.position}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial 
                color={enemy.type === 'moving' ? '#ff0055' : '#ff4400'} 
                emissive={enemy.type === 'moving' ? '#ff0055' : '#ff4400'}
                emissiveIntensity={2}
                wireframe
            />
        </mesh>
    );
}
