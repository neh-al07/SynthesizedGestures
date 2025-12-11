import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TemplateType, ParticleConfig, HandData } from '../types';

interface ParticleSystemProps {
  template: TemplateType;
  customConfig?: ParticleConfig;
  handRef: React.MutableRefObject<HandData>;
  currentColor: string;
}

const COUNT = 3000;
const DUMMY = new THREE.Object3D();

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ template, customConfig, handRef, currentColor }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  // Initialize random data for particles
  const particles = useMemo(() => {
    const data = [];
    for (let i = 0; i < COUNT; i++) {
      data.push({
        t: Math.random() * 100,
        speed: 0.5 + Math.random() * 0.5,
        factor: 20 + Math.random() * 100,
        radius: Math.random() * 5, // For Saturn ring
        angle: Math.random() * Math.PI * 2,
        x: (Math.random() - 0.5) * 10,
        y: (Math.random() - 0.5) * 10,
        z: (Math.random() - 0.5) * 10,
        mx: 0, my: 0, mz: 0 // Momentum
      });
    }
    return data;
  }, []);

  // Geometry and Material based on template
  const { geometry, material } = useMemo(() => {
    let geo: THREE.BufferGeometry;
    
    // Create simple shapes
    const circleGeo = new THREE.CircleGeometry(0.05, 8);
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0.25, 0.25);
    heartShape.bezierCurveTo(0.25, 0.25, 0.20, 0, 0, 0);
    heartShape.bezierCurveTo(-0.30, 0, -0.30, 0.35, -0.30, 0.35);
    heartShape.bezierCurveTo(-0.30, 0.55, -0.10, 0.77, 0.25, 0.95);
    heartShape.bezierCurveTo(0.60, 0.77, 0.80, 0.55, 0.80, 0.35);
    heartShape.bezierCurveTo(0.80, 0.35, 0.80, 0, 0.50, 0);
    heartShape.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);
    const heartGeo = new THREE.ShapeGeometry(heartShape);
    heartGeo.scale(0.05, 0.05, 0.05);

    // Star shape
    const starShape = new THREE.Shape();
    const outerRadius = 0.1;
    const innerRadius = 0.05;
    const spikes = 5;
    for(let i=0; i<spikes*2; i++){
       const r = (i%2 === 0)? outerRadius : innerRadius;
       const a = (Math.PI / spikes) * i;
       if(i===0) starShape.moveTo(Math.cos(a)*r, Math.sin(a)*r);
       else starShape.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    const starGeo = new THREE.ShapeGeometry(starShape);

    switch (template) {
      case TemplateType.HEARTS:
        geo = heartGeo;
        break;
      case TemplateType.FLOWERS:
      case TemplateType.SATURN:
        geo = circleGeo;
        break;
      case TemplateType.FIREWORKS:
        geo = starGeo;
        break;
      case TemplateType.CUSTOM:
        geo = customConfig?.shapeType === 'heart' ? heartGeo : 
              customConfig?.shapeType === 'star' ? starGeo : circleGeo;
        break;
      default:
        geo = circleGeo;
    }

    const mat = new THREE.MeshBasicMaterial({
      color: currentColor,
      transparent: true,
      opacity: 0.8,
    });

    return { geometry: geo, material: mat };
  }, [template, customConfig, currentColor]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    timeRef.current += delta;
    const t = timeRef.current;
    
    // Hand interaction params
    const hand = handRef.current;
    const tension = 1 - hand.isOpen; // 0 (relaxed) to 1 (tense/closed)
    const expansion = hand.isOpen * 2; // Expand when open
    
    // Physics parameters
    let gravity = 0;
    let speed = 1;
    let noise = 0.1;
    let spread = 1;

    if (template === TemplateType.CUSTOM && customConfig) {
      gravity = customConfig.gravity;
      speed = customConfig.speed;
      noise = customConfig.noiseStrength;
      spread = customConfig.spread;
    }

    meshRef.current.material.color.set(currentColor);

    let i = 0;
    for (const particle of particles) {
      const { t: pt, speed: ps, radius, angle } = particle;
      
      let x = 0, y = 0, z = 0;

      // Base Movement Logic per Template
      if (template === TemplateType.HEARTS) {
        // Parametric Heart
        // Combine a flowing field with a target heart shape
        const scale = 0.5 * spread + (expansion * 2);
        const loopT = (t * speed * ps + pt) % (Math.PI * 2);
        // Heart equation
        const hx = 16 * Math.pow(Math.sin(loopT), 3);
        const hy = 13 * Math.cos(loopT) - 5 * Math.cos(2*loopT) - 2 * Math.cos(3*loopT) - Math.cos(4*loopT);
        
        x = hx * 0.1 * scale;
        y = hy * 0.1 * scale;
        z = (Math.sin(loopT * 5 + pt) * 2) * (1-tension); // Flatten when tense

      } else if (template === TemplateType.FLOWERS) {
        // Phyllotaxis
        const theta = i * 137.5 * (Math.PI / 180); // Golden angle
        const r = 0.1 * Math.sqrt(i) * spread * (1 + expansion);
        // Swirl
        const spin = t * speed * 0.2;
        x = r * Math.cos(theta + spin);
        y = r * Math.sin(theta + spin);
        z = Math.sin(r + t) * (1 + tension * 5); // Pop out when tense

      } else if (template === TemplateType.SATURN) {
        // Ring
        const ringRadius = 5 + (i % 5) * 0.5 * spread;
        const orbitSpeed = (10 / ringRadius) * speed * 0.1;
        const currentAngle = angle + t * orbitSpeed;
        
        if (i < COUNT * 0.2) {
            // Planet body
            const r = 2 * Math.random();
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            x = r * Math.sin(phi) * Math.cos(theta);
            y = r * Math.sin(phi) * Math.sin(theta);
            z = r * Math.cos(phi);
        } else {
            // Rings
            x = ringRadius * Math.cos(currentAngle) * (1 + expansion * 0.5);
            z = ringRadius * Math.sin(currentAngle) * (1 + expansion * 0.5);
            y = (Math.random() - 0.5) * 0.5 * (1 + tension * 10); // Chaos on tension
        }

      } else if (template === TemplateType.FIREWORKS) {
        // Explosion loops
        const loopDuration = 3;
        const localTime = (t * speed + pt) % loopDuration;
        const progress = localTime / loopDuration;
        
        // Explosion radius
        const r = progress * 15 * spread * (0.5 + expansion);
        // Gravity effect
        const gy = -0.5 * 9.8 * Math.pow(progress, 2) * (1 + gravity);
        
        // Sphere distribution
        const theta = Math.random() * Math.PI * 2; // Stable random? No, need persistent direction
        // Re-use stored angle as direction
        const dirX = Math.sin(particle.t) * Math.cos(angle);
        const dirY = Math.sin(particle.t) * Math.sin(angle);
        const dirZ = Math.cos(particle.t);

        x = dirX * r;
        y = dirY * r + gy + (tension * 5); // Lift when tense
        z = dirZ * r;

        // Reset if mostly done and tension is high (hold explosion)
        if (tension > 0.8 && progress > 0.8) {
           // Freeze
           x *= 0.9; y *= 0.9; z *= 0.9;
        }
      } else if (template === TemplateType.CUSTOM) {
        // Generic flow with custom params
        // Vortex
        const r = (i / COUNT) * 10 * spread * expansion;
        const theta = t * speed + (i * 0.1);
        x = r * Math.cos(theta);
        z = r * Math.sin(theta);
        y = Math.sin(r + t) * 2 - (t * gravity);
        
        // Add noise
        x += Math.sin(t * 5 + i) * noise * tension * 5;
        y += Math.cos(t * 5 + i) * noise * tension * 5;
        z += Math.sin(t * 2 + i) * noise * tension * 5;
      }

      // Hand influence (Repulsion/Attraction)
      if (hand.detected) {
        const hx = (hand.position.x * 2 - 1) * 10;
        const hy = -(hand.position.y * 2 - 1) * 10;
        const dist = Math.sqrt((x-hx)**2 + (y-hy)**2);
        
        if (dist < 4) {
           // Push away if tense, pull if open
           const force = (4 - dist) / 4;
           const dirX = (x - hx) / dist;
           const dirY = (y - hy) / dist;
           
           const strength = tension > 0.5 ? 2 : -0.5; // Tense = Push, Open = Pull
           
           x += dirX * force * strength;
           y += dirY * force * strength;
        }
      }

      DUMMY.position.set(x, y, z);
      
      // Scale based on hand openness
      const s = (1 + Math.sin(t * 5 + i) * 0.2) * (1 + expansion * 0.5);
      DUMMY.scale.set(s, s, s);
      
      DUMMY.updateMatrix();
      meshRef.current.setMatrixAt(i, DUMMY.matrix);
      i++;
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, COUNT]} />
  );
};
