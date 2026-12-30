import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * BinaryIntelligenceScene — Genuine Three.js WebGL 3D Binary Kinetic Sculpture.
 *
 * Geometry (zero text, zero flat sprites):
 * - Interlocking extruded beveled hollow '0' torus arcs (metallic graphite & ivory)
 * - Four orthogonal beveled '1' monolith pillars that articulate radially
 * - Central faceted octahedral core wrapped inside a precision '0' ring
 * - Three-point studio lighting (key + rim + traveling Arctic Mint point light)
 *
 * Respects prefers-reduced-motion, caps DPR at 2, disposes all GPU resources,
 * and falls back gracefully to a static SVG mark if WebGL is unavailable.
 */
function StaticSvgFallback({ px }) {
  return (
    <svg width={px} height={px} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="12.5" stroke="var(--border-strong)" strokeWidth="1.4" strokeDasharray="4.5 2.4" />
      <ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-32 16 16)" stroke="var(--accent)" strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(32 16 16)" stroke="var(--accent-strong)" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="5" stroke="var(--text-primary)" strokeWidth="1.9" />
      <rect x="14.9" y="11.6" width="2.2" height="8.8" rx="0.7" fill="var(--accent)" />
    </svg>
  );
}

export default function BinaryIntelligenceScene({ px = 148 }) {
  const hostRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(px, px);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.appendChild(renderer.domElement);

    // Handle WebGL context loss gracefully
    const onContextLost = (e) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Read theme tokens for Arctic Dark / Light / custom presets
    const styles = getComputedStyle(document.documentElement);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const accentHex = styles.getPropertyValue('--accent').trim() || (isLight ? '#397F6C' : '#8CC9B5');
    const accentStrongHex = styles.getPropertyValue('--accent-strong').trim() || (isLight ? '#286C5B' : '#65AC98');
    const primaryHex = styles.getPropertyValue('--text-primary').trim() || (isLight ? '#202D30' : '#E8F0ED');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.25, 5.25);

    // Three-point studio lighting + traveling mint point light
    const ambient = new THREE.AmbientLight(isLight ? 0xeef3f1 : 0x9ab0b0, isLight ? 1.15 : 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, isLight ? 1.85 : 2.1);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), isLight ? 1.1 : 1.75);
    rimLight.position.set(-4.5, -2.5, -3.5);
    scene.add(rimLight);

    const pulseLight = new THREE.PointLight(new THREE.Color(accentHex), isLight ? 1.4 : 3.2, 8);
    pulseLight.position.set(1.8, 1.2, 2.2);
    scene.add(pulseLight);

    // Shared PBR materials
    const matGraphite = new THREE.MeshStandardMaterial({
      color: isLight ? 0x3b4d50 : 0x26363c,
      metalness: 0.82,
      roughness: 0.24,
    });
    const matIvory = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryHex),
      metalness: isLight ? 0.55 : 0.42,
      roughness: 0.28,
    });
    const matMint = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      metalness: 0.48,
      roughness: 0.22,
      emissive: new THREE.Color(accentStrongHex),
      emissiveIntensity: isLight ? 0.18 : 0.42,
    });

    const geometries = [];
    const track = (g) => {
      geometries.push(g);
      return g;
    };

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Outer split '0' torus arcs (counter-rotating precision-machined half-rings)
    const outerArcGeo = track(new THREE.TorusGeometry(1.42, 0.085, 20, 64, Math.PI * 0.78));
    const outerGroup = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const arc = new THREE.Mesh(outerArcGeo, matGraphite);
      arc.rotation.z = i * Math.PI + 0.18;
      outerGroup.add(arc);
    }
    const outerMintTickGeo = track(new THREE.TorusGeometry(1.42, 0.042, 16, 40, Math.PI * 0.18));
    for (let i = 0; i < 2; i++) {
      const tick = new THREE.Mesh(outerMintTickGeo, matMint);
      tick.rotation.z = i * Math.PI - 0.18;
      outerGroup.add(tick);
    }
    sculpture.add(outerGroup);

    // 2. Mid inclined interlocking '0' hollow ring assembly
    const midGroup = new THREE.Group();
    const midTorusGeo = track(new THREE.TorusGeometry(1.06, 0.068, 18, 64));
    const midTorusA = new THREE.Mesh(midTorusGeo, matMint);
    midTorusA.rotation.x = Math.PI * 0.34;
    midTorusA.rotation.y = Math.PI * 0.16;
    midGroup.add(midTorusA);

    const midTorusB = new THREE.Mesh(midTorusGeo, matIvory);
    midTorusB.rotation.x = -Math.PI * 0.32;
    midTorusB.rotation.y = -Math.PI * 0.22;
    midTorusB.scale.setScalar(0.84);
    midGroup.add(midTorusB);
    sculpture.add(midGroup);

    // 3. Four beveled extruded '1' monolith pillars (radial articulation)
    const shape1 = new THREE.Shape();
    const bw = 0.095, bh = 0.36;
    shape1.moveTo(-bw, -bh);
    shape1.lineTo(bw, -bh);
    shape1.lineTo(bw, bh);
    shape1.lineTo(-bw, bh);
    shape1.closePath();

    const monolithGeo = track(
      new THREE.ExtrudeGeometry(shape1, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.025,
        bevelSegments: 3,
      })
    );
    monolithGeo.center();

    const monolithGroup = new THREE.Group();
    const monoliths = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(monolithGeo, i % 2 === 0 ? matIvory : matMint);
      const angle = (i * Math.PI) / 2;
      m.position.set(Math.cos(angle) * 0.72, Math.sin(angle) * 0.72, 0);
      m.rotation.z = angle + Math.PI / 2;
      monolithGroup.add(m);
      monoliths.push({ mesh: m, angle, phase: i * (Math.PI / 2) });
    }
    sculpture.add(monolithGroup);

    // 4. Central binary core: hollow extruded '0' ring intersected by a faceted '1' octahedron
    const coreGroup = new THREE.Group();
    const coreRingGeo = track(new THREE.TorusGeometry(0.42, 0.075, 20, 48));
    const coreRing = new THREE.Mesh(coreRingGeo, matIvory);
    coreGroup.add(coreRing);

    const coreSpindleGeo = track(new THREE.OctahedronGeometry(0.24, 0));
    const coreSpindle = new THREE.Mesh(coreSpindleGeo, matMint);
    coreSpindle.scale.set(0.75, 1.95, 0.75);
    coreGroup.add(coreSpindle);
    sculpture.add(coreGroup);

    // Render helper
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderAt = (t) => {
      // Multi-axis precision choreography (no simple flat zoom!)
      outerGroup.rotation.z = t * 0.34;
      outerGroup.rotation.x = Math.sin(t * 0.38) * 0.42;
      outerGroup.rotation.y = Math.cos(t * 0.29) * 0.35;

      midGroup.rotation.y = -t * 0.56;
      midGroup.rotation.x = Math.sin(t * 0.46) * 0.55;
      midTorusA.rotation.z = t * 0.42;
      midTorusB.rotation.z = -t * 0.52;

      monolithGroup.rotation.x = t * 0.48;
      monolithGroup.rotation.y = Math.sin(t * 0.33) * 0.65;
      for (const item of monoliths) {
        const radial = 0.66 + 0.14 * Math.sin(t * 1.65 + item.phase);
        item.mesh.position.set(
          Math.cos(item.angle) * radial,
          Math.sin(item.angle) * radial,
          Math.sin(t * 1.3 + item.phase) * 0.24
        );
        item.mesh.rotation.y = Math.sin(t * 1.1 + item.phase) * 0.5;
      }

      coreGroup.rotation.y = t * 0.85;
      coreGroup.rotation.x = Math.cos(t * 0.55) * 0.38;
      coreSpindle.rotation.y = -t * 1.4;

      // Traveling mint illumination around the sculpture
      pulseLight.position.set(
        Math.cos(t * 0.9) * 2.2,
        Math.sin(t * 0.7) * 1.8,
        1.8 + Math.sin(t * 0.5) * 0.8
      );
      matMint.emissiveIntensity = (isLight ? 0.14 : 0.34) + 0.18 * (0.5 + 0.5 * Math.sin(t * 2.2));

      // Subtle camera parallax orbit
      camera.position.x = Math.sin(t * 0.28) * 0.42;
      camera.position.y = 0.2 + Math.cos(t * 0.22) * 0.28;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    if (reduced) {
      renderAt(1.85);
    } else {
      let rafId = 0;
      const start = performance.now();
      const loop = (now) => {
        if (document.hidden) {
          rafId = requestAnimationFrame(loop);
          return;
        }
        renderAt((now - start) / 1000 + 1.4);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        geometries.forEach((g) => g.dispose());
        matGraphite.dispose();
        matIvory.dispose();
        matMint.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    }

    return () => {
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      geometries.forEach((g) => g.dispose());
      matGraphite.dispose();
      matIvory.dispose();
      matMint.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [px]);

  if (webglFailed) {
    return <StaticSvgFallback px={Math.min(px, 64)} />;
  }

  return <div ref={hostRef} style={{ width: px, height: px, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true" />;
}
