import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function AuthArenaScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 4.8, 8.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xffffff, 0x17345c, 2.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3, 6, 4);
    scene.add(keyLight);

    const arena = new THREE.Group();
    scene.add(arena);

    const fieldMaterial = new THREE.MeshStandardMaterial({
      color: 0x17a66a,
      roughness: 0.58,
      metalness: 0.04
    });
    const field = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 4.1), fieldMaterial);
    field.position.y = -0.1;
    arena.add(field);

    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xe9f7ff });
    const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 4), lineMaterial);
    centerLine.position.y = 0.01;
    arena.add(centerLine);

    const midCircle = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.018, 10, 72),
      lineMaterial
    );
    midCircle.rotation.x = Math.PI / 2;
    midCircle.position.y = 0.025;
    arena.add(midCircle);

    const border = new THREE.Mesh(
      new THREE.TorusGeometry(3.95, 0.035, 12, 128),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x102f74, roughness: 0.35 })
    );
    border.scale.z = 0.6;
    border.rotation.x = Math.PI / 2;
    border.position.y = -0.02;
    arena.add(border);

    const barMaterial = new THREE.MeshStandardMaterial({
      color: 0xf2a900,
      emissive: 0x3b2500,
      roughness: 0.42,
      metalness: 0.12
    });
    const bars = [1.2, 1.75, 1.05, 2.15, 1.55].map((height, index) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, height, 0.38), barMaterial.clone());
      bar.position.set(-2.2 + index * 1.1, height / 2 + 0.1, -1.55);
      arena.add(bar);
      return bar;
    });

    const markerMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x163a87,
      roughness: 0.22
    });
    const markers = Array.from({ length: 14 }, (_, index) => {
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), markerMaterial);
      const angle = (index / 14) * Math.PI * 2;
      marker.position.set(Math.cos(angle) * 3.15, 0.22, Math.sin(angle) * 1.95);
      arena.add(marker);
      return marker;
    });

    const scorePanel = new THREE.Group();
    scorePanel.position.set(0, 2.25, -1.7);
    arena.add(scorePanel);

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.05, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0x0e1b35,
        emissive: 0x071025,
        roughness: 0.28,
        metalness: 0.1
      })
    );
    scorePanel.add(panel);

    const panelGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.45),
      new THREE.MeshBasicMaterial({ color: 0x17a66a, transparent: true, opacity: 0.72 })
    );
    panelGlow.position.z = 0.07;
    scorePanel.add(panelGlow);

    const clock = new THREE.Clock();
    let frameId = 0;

    function resize() {
      const width = host.clientWidth || 520;
      const height = host.clientHeight || 420;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function animate() {
      const elapsed = clock.getElapsedTime();
      arena.rotation.y = Math.sin(elapsed * 0.35) * 0.16;
      arena.rotation.x = -0.22 + Math.sin(elapsed * 0.28) * 0.025;
      bars.forEach((bar, index) => {
        bar.scale.y = 1 + Math.sin(elapsed * 1.8 + index) * 0.08;
      });
      markers.forEach((marker, index) => {
        marker.position.y = 0.22 + Math.sin(elapsed * 1.5 + index * 0.7) * 0.08;
      });
      panelGlow.material.opacity = 0.55 + Math.sin(elapsed * 2.2) * 0.16;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }

    resize();
    animate();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      host.removeChild(renderer.domElement);
      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry?.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        } else {
          object.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return <div className="auth-arena-scene" ref={hostRef} aria-hidden="true" />;
}
