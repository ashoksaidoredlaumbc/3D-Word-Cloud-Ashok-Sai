import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import type { WordData } from '../types';
import * as THREE from 'three';

interface WordCloudProps {
    words: WordData[];
    pattern?: '3d-random' | 'sphere' | 'helix' | 'cube' | 'cylinder' | 'wave' | 'torus' | 'galaxy' | 'dna';
}

interface Word3DProps {
    word: string;
    weight: number;
    position: [number, number, number];
    color: string;
}

const Word3D = ({ word, weight, position, color }: Word3DProps) => {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (meshRef.current) {
            // Gentle floating animation
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
            // Subtle rotation
            meshRef.current.rotation.y += 0.002;
        }
    });

    const fontSize = 0.2 + weight * 0.8;

    return (
        <Text
            ref={meshRef}
            position={position}
            fontSize={fontSize}
            color={color}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="#000000"
        >
            {word}
        </Text>
    );
};

export const WordCloud3D = ({ words, pattern = '3d-random' }: WordCloudProps) => {
    // Generate positions based on selected pattern
    const generatePosition = (index: number, total: number): [number, number, number] => {
        switch (pattern) {
            case 'sphere':
                return generateSpherePosition(index, total);
            case 'helix':
                return generateHelixPosition(index, total);
            case 'cube':
                return generateCubePosition(index, total);
            case 'cylinder':
                return generateCylinderPosition(index, total);
            case 'wave':
                return generateWavePosition(index, total);
            case 'torus':
                return generateTorusPosition(index, total);
            case 'galaxy':
                return generateGalaxyPosition(index, total);
            case 'dna':
                return generateDNAPosition(index, total);
            case '3d-random':
            default:
                return generateRandomPosition(index);
        }
    };

    // Random cloud
    const generateRandomPosition = (index: number): [number, number, number] => {
        const seed = index * 12345.6789;
        const random1 = Math.sin(seed) * 10000;
        const random2 = Math.sin(seed * 1.1) * 10000;
        const random3 = Math.sin(seed * 1.2) * 10000;

        const x1 = random1 - Math.floor(random1);
        const x2 = random2 - Math.floor(random2);
        const x3 = random3 - Math.floor(random3);

        const range = 4;

        return [
            (x1 - 0.5) * range,
            (x2 - 0.5) * range,
            (x3 - 0.5) * range,
        ];
    };

    // Sphere
    const generateSpherePosition = (index: number, total: number): [number, number, number] => {
        const phi = Math.acos(-1 + (2 * index) / total);
        const theta = Math.sqrt(total * Math.PI) * phi;
        const radius = 3;

        return [
            radius * Math.cos(theta) * Math.sin(phi),
            radius * Math.sin(theta) * Math.sin(phi),
            radius * Math.cos(phi),
        ];
    };

    // Helix
    const generateHelixPosition = (index: number, total: number): [number, number, number] => {
        const height = 6;
        const radius = 2.5;
        const turns = 3;

        const t = (index / total) * turns * Math.PI * 2;
        const y = (index / total) * height - height / 2;

        return [
            radius * Math.cos(t),
            y,
            radius * Math.sin(t),
        ];
    };

    // Cube
    const generateCubePosition = (index: number, total: number): [number, number, number] => {
        const size = 3;
        const face = Math.floor(index / (total / 6));
        const localIndex = index % Math.ceil(total / 6);
        const localTotal = Math.ceil(total / 6);

        const seed1 = localIndex * 9876.54321;
        const seed2 = localIndex * 5432.1;
        const r1 = Math.sin(seed1) * 10000;
        const r2 = Math.sin(seed2) * 10000;
        const u = (r1 - Math.floor(r1)) - 0.5;
        const v = (r2 - Math.floor(r2)) - 0.5;

        switch (face) {
            case 0: return [size, u * size, v * size]; // Right
            case 1: return [-size, u * size, v * size]; // Left
            case 2: return [u * size, size, v * size]; // Top
            case 3: return [u * size, -size, v * size]; // Bottom
            case 4: return [u * size, v * size, size]; // Front
            default: return [u * size, v * size, -size]; // Back
        }
    };

    // Cylinder
    const generateCylinderPosition = (index: number, total: number): [number, number, number] => {
        const height = 6;
        const radius = 2.5;

        const angle = (index / total) * Math.PI * 2;
        const y = (index / total) * height - height / 2;

        return [
            radius * Math.cos(angle),
            y,
            radius * Math.sin(angle),
        ];
    };

    // Wave
    const generateWavePosition = (index: number, total: number): [number, number, number] => {
        const width = 6;
        const depth = 4;
        const amplitude = 2;

        const x = (index / total) * width - width / 2;
        const z = ((index % 10) / 10) * depth - depth / 2;
        const y = Math.sin(x * 0.8) * amplitude;

        return [x, y, z];
    };

    // Torus (Donut)
    const generateTorusPosition = (index: number, total: number): [number, number, number] => {
        const majorRadius = 2.5; // Distance from center to tube center
        const minorRadius = 1; // Tube radius

        const u = (index / total) * Math.PI * 2; // Angle around the tube
        const v = ((index * 7) % total / total) * Math.PI * 2; // Angle around the major circle

        const x = (majorRadius + minorRadius * Math.cos(v)) * Math.cos(u);
        const y = minorRadius * Math.sin(v);
        const z = (majorRadius + minorRadius * Math.cos(v)) * Math.sin(u);

        return [x, y, z];
    };

    // Galaxy Spiral
    const generateGalaxyPosition = (index: number, total: number): [number, number, number] => {
        const arms = 3; // Number of spiral arms
        const armIndex = index % arms;
        const positionInArm = Math.floor(index / arms);
        const totalInArm = Math.ceil(total / arms);

        const angle = (positionInArm / totalInArm) * Math.PI * 4; // 2 full rotations
        const armOffset = (armIndex / arms) * Math.PI * 2;
        const radius = (positionInArm / totalInArm) * 3;

        const x = radius * Math.cos(angle + armOffset);
        const z = radius * Math.sin(angle + armOffset);
        const y = (Math.random() - 0.5) * 0.5; // Slight vertical variation

        return [x, y, z];
    };

    // DNA Double Helix
    const generateDNAPosition = (index: number, total: number): [number, number, number] => {
        const height = 6;
        const radius = 1.5;
        const turns = 2;

        const strand = index % 2; // Which strand (0 or 1)
        const t = (Math.floor(index / 2) / Math.floor(total / 2)) * turns * Math.PI * 2;
        const y = (Math.floor(index / 2) / Math.floor(total / 2)) * height - height / 2;

        // Offset second strand by 180 degrees
        const offset = strand * Math.PI;

        const x = radius * Math.cos(t + offset);
        const z = radius * Math.sin(t + offset);

        return [x, y, z];
    };

    // Generate bright vibrant colors based on weight
    const getColor = (weight: number): string => {
        const hue = weight * 360;
        const saturation = 85 + weight * 15;
        const lightness = 55 + weight * 10;
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    };

    return (
        <div style={{ width: '100%', height: '600px' }}>
            <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} />

                {words.map((wordData, index) => (
                    <Word3D
                        key={`${wordData.word}-${index}`}
                        word={wordData.word}
                        weight={wordData.weight}
                        position={generatePosition(index, words.length)}
                        color={getColor(wordData.weight)}
                    />
                ))}

                <OrbitControls
                    enableZoom={true}
                    enablePan={true}
                    enableRotate={true}
                    autoRotate={true}
                    autoRotateSpeed={0.5}
                    mouseButtons={{
                        LEFT: THREE.MOUSE.ROTATE,
                        MIDDLE: THREE.MOUSE.DOLLY,
                        RIGHT: THREE.MOUSE.PAN
                    }}
                />
            </Canvas>
        </div>
    );
};
