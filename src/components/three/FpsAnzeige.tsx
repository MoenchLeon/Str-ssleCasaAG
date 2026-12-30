import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

export default function FpsAnzeige() {
  const ref = useRef<HTMLSpanElement>(null);
  const bilder = useRef(0);
  const letzt = useRef(performance.now());
  useEffect(() => { bilder.current = 0; letzt.current = performance.now(); }, []);
  useFrame(({ invalidate }) => {
    invalidate();
    bilder.current++;
    const jetzt = performance.now();
    const diff = jetzt - letzt.current;
    if (diff >= 500) {
      const fps = Math.round((bilder.current / diff) * 1000);
      if (ref.current) ref.current.textContent = `${fps} fps`;
      bilder.current = 0;
      letzt.current = jetzt;
    }
  });
  return (
    <Html center={false} style={{ position: 'fixed', top: 8, right: 8, padding: '4px 8px', background: 'rgba(0,0,0,.7)', color: '#0f0', fontFamily: 'monospace', fontSize: 14, zIndex: 9999, pointerEvents: 'none' }}>
      <span ref={ref}>– fps</span>
    </Html>
  );
}
