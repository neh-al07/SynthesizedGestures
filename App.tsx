import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ParticleSystem } from './components/ParticleSystem';
import { UI } from './components/UI';
import { HandTrackerService } from './services/handTracking';
import { TemplateType, ParticleConfig, HandData } from './types';

function App() {
  const [template, setTemplate] = useState<TemplateType>(TemplateType.HEARTS);
  const [color, setColor] = useState('#ff0055');
  const [customConfig, setCustomConfig] = useState<ParticleConfig | undefined>(undefined);
  const [handDetected, setHandDetected] = useState(false);

  // Mutable ref to share hand data with Three.js loop without re-renders
  const handRef = useRef<HandData>({
    isOpen: 1,
    position: { x: 0.5, y: 0.5 },
    pinchDistance: 0,
    detected: false
  });

  useEffect(() => {
    const tracker = new HandTrackerService((result) => {
      const hands = result.landmarks;
      if (hands && hands.length > 0) {
        // Simple logic: Use first detected hand
        const hand = hands[0]; // array of 21 points
        
        // Calculate "openness" based on finger tips vs wrist (point 0)
        // Wrist: 0, IndexTip: 8, ThumbTip: 4, MiddleTip: 12
        const wrist = hand[0];
        const indexTip = hand[8];
        const thumbTip = hand[4];
        
        // 1. Pinch distance (Thumb to Index)
        const pinchDist = Math.sqrt(
          (indexTip.x - thumbTip.x) ** 2 + 
          (indexTip.y - thumbTip.y) ** 2
        );

        // 2. Openness (Average distance of fingertips from wrist)
        // A crude approximation
        const tips = [8, 12, 16, 20];
        let totalDist = 0;
        tips.forEach(idx => {
          totalDist += Math.sqrt((hand[idx].x - wrist.x)**2 + (hand[idx].y - wrist.y)**2);
        });
        const avgDist = totalDist / 4;
        
        // Normalize roughly: Closed ~0.15, Open ~0.4 (depends on camera distance)
        // We'll map dynamic range or fixed. Fixed is safer for demo.
        const isOpen = Math.min(Math.max((avgDist - 0.1) * 3, 0), 1);

        handRef.current = {
          isOpen,
          position: { x: 1 - wrist.x, y: wrist.y }, // Mirror x
          pinchDistance: pinchDist,
          detected: true
        };
        
        // Update UI state sparingly
        if (!handRef.current.detected) setHandDetected(true);
      } else {
        handRef.current.detected = false;
        // Slowly relax back to neutral if lost
        handRef.current.isOpen = 0.8;
        if (handRef.current.detected) setHandDetected(false);
      }
      setHandDetected(handRef.current.detected);
    });

    tracker.initialize();

    return () => {
      tracker.stop();
    };
  }, []);

  const handleCustomConfig = (config: ParticleConfig) => {
    setCustomConfig(config);
    setColor(config.color);
  };

  return (
    <div className="relative w-full h-screen bg-black">
      <UI 
        currentTemplate={template}
        onSelectTemplate={setTemplate}
        currentColor={color}
        onColorChange={setColor}
        onCustomConfig={handleCustomConfig}
        handDetected={handDetected}
      />
      
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }} gl={{ antialias: false }}>
        <color attach="background" args={['#050505']} />
        <ambientLight intensity={0.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Suspense fallback={null}>
          <ParticleSystem 
            template={template} 
            handRef={handRef} 
            currentColor={color}
            customConfig={customConfig}
          />
        </Suspense>
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}

export default App;
