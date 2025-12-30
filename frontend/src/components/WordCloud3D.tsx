import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls } from '@react-three/drei';
import type { WordData } from '../types';
import * as THREE from 'three';

interface WordCloudProps {
    words: WordData[];
    pattern?: '3d-random' | 'sphere' | 'helix' | 'cube' | 'cylinder' | 'wave' | 'torus' | 'galaxy' | 'dna';
    onWordHover?: (word: string | null, weight: number | null) => void;
    onWordDoubleClick?: (word: string) => void;
    highlightedWords?: Set<string>;
}

interface Word3DProps {
    word: string;
    weight: number;
    position: [number, number, number];
    color: string;
    onHover?: (word: string | null, weight: number | null) => void;
    onDoubleClick?: (word: string) => void;
    isHighlighted?: boolean;
}

const Word3D = ({ word, weight, position, color, onHover, onDoubleClick, isHighlighted }: Word3DProps) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const lastClickTimeRef = useRef<number>(0);

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
            meshRef.current.rotation.y += 0.002;
        }
    });

    const handleClick = (e: any) => {
        e.stopPropagation();

        const now = Date.now();
        const timeSinceLastClick = now - lastClickTimeRef.current;

        if (timeSinceLastClick < 400) {
            // Double click detected (within 400ms)
            onDoubleClick?.(word);
            lastClickTimeRef.current = 0; // Reset
        } else {
            // First click
            lastClickTimeRef.current = now;
        }
    };

    const fontSize = 0.2 + weight * 0.8;
    const displayColor = isHighlighted ? '#FFD700' : color;

    return (
        <Text
            ref={meshRef}
            position={position}
            fontSize={fontSize}
            color={displayColor}
            anchorX="center"
            anchorY="middle"
            outlineWidth={isHighlighted ? 0.05 : 0.02}
            outlineColor={isHighlighted ? '#FFA500' : '#000000'}
            onPointerOver={() => onHover?.(word, weight)}
            onPointerOut={() => onHover?.(null, null)}
            onClick={handleClick}
        >
            {word}
        </Text>
    );
};

export const WordCloud3D = ({
    words,
    pattern = '3d-random',
    onWordHover,
    onWordDoubleClick,
    highlightedWords = new Set()
}: WordCloudProps) => {
    // Generate positions based on selected pattern
    const generatePosition = (index: number, total: number): [number, number, number] => {
        switch (pattern) {
            case '3d-random':
                return generateRandomPosition(index, total);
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
            default:
                return generateRandomPosition(index, total);
        }
    };

    // Random cloud distribution (seeded by index for consistency)
    const generateRandomPosition = (index: number, total: number): [number, number, number] => {
        const radius = 5;
        // Use index as seed for consistent "random" positions
        const seed1 = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
        const seed2 = Math.sin(index * 93.9898 + 12.233) * 43758.5453;
        const seed3 = Math.sin(index * 45.9898 + 34.233) * 43758.5453;

        const x = (seed1 - Math.floor(seed1)) * 2 - 1;
        const y = (seed2 - Math.floor(seed2)) * 2 - 1;
        const z = (seed3 - Math.floor(seed3)) * 2 - 1;

        return [
            x * radius,
            y * radius,
            z * radius,
        ];
    };

    // Sphere distribution
    const generateSpherePosition = (index: number, total: number): [number, number, number] => {
        const phi = Math.acos(-1 + (2 * index) / total);
        const theta = Math.sqrt(total * Math.PI) * phi;
        const radius = 4;

        return [
            radius * Math.cos(theta) * Math.sin(phi),
            radius * Math.sin(theta) * Math.sin(phi),
            radius * Math.cos(phi),
        ];
    };

    // Helix/Spiral distribution
    const generateHelixPosition = (index: number, total: number): [number, number, number] => {
        const t = (index / total) * Math.PI * 4;
        const radius = 3;
        const height = 6;

        return [
            radius * Math.cos(t),
            (index / total) * height - height / 2,
            radius * Math.sin(t),
        ];
    };

    // Cube distribution
    const generateCubePosition = (index: number, total: number): [number, number, number] => {
        const size = 5;
        const localTotal = Math.ceil(Math.cbrt(total));
        const x = (index % localTotal) / localTotal;
        const y = (Math.floor(index / localTotal) % localTotal) / localTotal;
        const z = Math.floor(index / (localTotal * localTotal)) / localTotal;

        return [
            (x - 0.5) * size,
            (y - 0.5) * size,
            (z - 0.5) * size,
        ];
    };

    // Cylinder distribution
    const generateCylinderPosition = (index: number, total: number): [number, number, number] => {
        const radius = 3;
        const height = 6;
        const theta = (index / total) * Math.PI * 2 * 3;
        const y = (index / total) * height - height / 2;

        return [
            radius * Math.cos(theta),
            y,
            radius * Math.sin(theta),
        ];
    };

    // Wave distribution
    const generateWavePosition = (index: number, total: number): [number, number, number] => {
        const width = 8;
        const depth = 8;
        const cols = Math.ceil(Math.sqrt(total));
        const x = (index % cols) / cols * width - width / 2;
        const z = Math.floor(index / cols) / cols * depth - depth / 2;
        const y = Math.sin(x) * Math.cos(z) * 2;

        return [x, y, z];
    };

    // Torus (donut) distribution
    const generateTorusPosition = (index: number, total: number): [number, number, number] => {
        const majorRadius = 4;
        const minorRadius = 1.5;
        const u = (index / total) * Math.PI * 2;
        const v = ((index * 7) % total / total) * Math.PI * 2;

        return [
            (majorRadius + minorRadius * Math.cos(v)) * Math.cos(u),
            minorRadius * Math.sin(v),
            (majorRadius + minorRadius * Math.cos(v)) * Math.sin(u),
        ];
    };

    // Galaxy spiral distribution
    const generateGalaxyPosition = (index: number, total: number): [number, number, number] => {
        const arms = 3;
        const armIndex = index % arms;
        const t = (index / total) * Math.PI * 4;
        const armOffset = (armIndex / arms) * Math.PI * 2;
        const radius = 1 + (index / total) * 4;

        return [
            radius * Math.cos(t + armOffset),
            (Math.random() - 0.5) * 0.5,
            radius * Math.sin(t + armOffset),
        ];
    };

    // DNA double helix distribution
    const generateDNAPosition = (index: number, total: number): [number, number, number] => {
        const t = (index / total) * Math.PI * 6;
        const radius = 2;
        const height = 8;
        const strand = index % 2;
        const offset = strand * Math.PI;

        return [
            radius * Math.cos(t + offset),
            (index / total) * height - height / 2,
            radius * Math.sin(t + offset),
        ];
    };

    // Color based on weight
    const getColor = (weight: number): string => {
        const colors = [
            '#FF6B6B', // Red
            '#4ECDC4', // Teal
            '#45B7D1', // Blue
            '#FFA07A', // Light Salmon
            '#98D8C8', // Mint
            '#F7DC6F', // Yellow
            '#BB8FCE', // Purple
            '#85C1E2', // Sky Blue
            '#F8B739', // Orange
        ];

        const index = Math.floor(weight * (colors.length - 1));
        return colors[index];
    };

    return (
        <div style={{ width: '100%', height: '600px', background: 'transparent' }}>
            <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />

                {words.map((wordData, index) => (
                    <Word3D
                        key={`${wordData.word}-${index}`}
                        word={wordData.word}
                        weight={wordData.weight}
                        position={generatePosition(index, words.length)}
                        color={getColor(wordData.weight)}
                        onHover={onWordHover}
                        onDoubleClick={onWordDoubleClick}
                        isHighlighted={highlightedWords.has(wordData.word)}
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
                        RIGHT: THREE.MOUSE.PAN,
                    }}
                />
            </Canvas>
        </div>
    );
};
