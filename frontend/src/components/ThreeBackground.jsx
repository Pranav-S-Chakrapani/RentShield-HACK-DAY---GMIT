import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeBackground({ accentColor = "#00e5ff" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 3.5, 10);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Neon wireframe perspective grid
    const grid = new THREE.GridHelper(60, 40, accentColor, accentColor);
    grid.position.y = -3.5;
    grid.material.opacity = 0.28;
    grid.material.transparent = true;
    scene.add(grid);

    // Floating low-poly geometries
    const wireMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe8e8e8,
      metalness: 0.9,
      roughness: 0.2,
    });

    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), wireMat);
    ico.position.set(-5.5, 2.2, -3);
    scene.add(ico);

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), chromeMat);
    sphere.position.set(5.5, 2.5, -4);
    scene.add(sphere);

    const pyramid = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 4), wireMat);
    pyramid.position.set(0, 3.8, -6);
    scene.add(pyramid);

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(5, 10, 7);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x8888ff, 0.6));

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!reducedMotion) {
        ico.rotation.x += 0.004;
        ico.rotation.y += 0.006;
        sphere.rotation.y += 0.005;
        pyramid.rotation.y -= 0.006;
        grid.position.z = (grid.position.z + 0.03) % 1.5;
        camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.04;
        camera.position.y += (3.5 - mouseY * 0.8 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, -2);
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [accentColor]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
