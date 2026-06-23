import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';
import type { PotteryState } from '../hooks/usePotteryState';

interface PotterySceneProps {
  state: PotteryState;
}

function createClayGeometry(profile: number[]): THREE.BufferGeometry {
  const height = 3.0;
  const segments = profile.length;
  const radiusSegments = 48;

  const points: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const y = (i / (segments - 1)) * height;
    const r = profile[i];
    points.push(new THREE.Vector2(r, y));
  }
  const topRadius = profile[segments - 1];
  const innerTopY = height - 0.05;
  points.push(new THREE.Vector2(topRadius * 0.95, innerTopY));
  for (let i = segments - 2; i >= 0; i--) {
    const y = (i / (segments - 1)) * height;
    const r = profile[i] * 0.85;
    points.push(new THREE.Vector2(Math.max(0.02, r), y));
  }
  points.push(new THREE.Vector2(0, 0));

  const geometry = new THREE.LatheGeometry(points, radiusSegments);
  geometry.computeVertexNormals();
  return geometry;
}

function createDefaultProfile(radius: number, segments: number): number[] {
  const profile: number[] = [];
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    // Slight curve outward
    const r = radius * (1 + 0.1 * Math.sin(t * Math.PI));
    profile.push(r);
  }
  return profile;
}

export default function PotteryScene({ state }: PotterySceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const clayMeshRef = useRef<THREE.Mesh | null>(null);
  const wheelMeshRef = useRef<THREE.Mesh | null>(null);
  const profileRef = useRef<number[]>([]);
  const isDraggingRef = useRef(false);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const pointerPosRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const clayGroupRef = useRef<THREE.Group>(new THREE.Group());

  const profileSegments = 32;

  // Initialize profile
  useEffect(() => {
    profileRef.current = createDefaultProfile(state.clayRadius, profileSegments);
  }, []);

  // Create/update clay mesh
  const updateClayMesh = useCallback(() => {
    if (!clayMeshRef.current || !sceneRef.current) return;

    const oldMesh = clayMeshRef.current;
    const parent = oldMesh.parent;
    if (!parent) return;

    const geometry = createClayGeometry(profileRef.current);
    const material = new THREE.MeshStandardMaterial({
      color: 0xd4a574,
      roughness: 0.5,
      metalness: 0.1,
      flatShading: false,
    });

    const newMesh = new THREE.Mesh(geometry, material);
    newMesh.position.y = 0.3;
    newMesh.castShadow = true;
    newMesh.receiveShadow = true;

    parent.remove(oldMesh);
    if (oldMesh.geometry) oldMesh.geometry.dispose();
    if (oldMesh.material) {
      const mat = oldMesh.material as THREE.Material;
      mat.dispose();
    }
    parent.add(newMesh);
    clayMeshRef.current = newMesh;
  }, []);

  // Initialize scene
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF5F0E8);
    scene.fog = new THREE.Fog(0xF5F0E8, 8, 25);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4, 2.5, 5);
    camera.lookAt(0, 1.5, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff5e8, 2.0);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.5);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffccaa, 2.0);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffeedd, 2.5);
    rimLight.position.set(0, 1, -4);
    scene.add(rimLight);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(20, 20);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe8ddd0,
      roughness: 0.9,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper for reference
    const gridHelper = new THREE.GridHelper(10, 20, 0xccbbaa, 0xddd5c8);
    gridHelper.position.y = -0.49;
    scene.add(gridHelper);

    // Clay group
    const clayGroup = new THREE.Group();
    clayGroupRef.current = clayGroup;
    scene.add(clayGroup);

    // Pottery wheel
    const wheelGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.2, 64);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x8b7d6b,
      roughness: 0.3,
      metalness: 0.5,
    });
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.y = 0.1;
    wheel.castShadow = true;
    wheel.receiveShadow = true;
    wheelMeshRef.current = wheel;
    clayGroup.add(wheel);

    // Wheel rim
    const rimGeo = new THREE.TorusGeometry(1.8, 0.05, 16, 64);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xa09080,
      roughness: 0.2,
      metalness: 0.7,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.2;
    rim.receiveShadow = true;
    clayGroup.add(rim);

    // Initial clay
    profileRef.current = createDefaultProfile(state.clayRadius, profileSegments);
    const clayGeo = createClayGeometry(profileRef.current);
    const clayMat = new THREE.MeshStandardMaterial({
      color: 0xd4a574,
      roughness: 0.5,
      metalness: 0.1,
      flatShading: false,
    });
    const clay = new THREE.Mesh(clayGeo, clayMat);
    clay.position.y = 0.3;
    clay.castShadow = true;
    clay.receiveShadow = true;
    clayMeshRef.current = clay;
    clayGroup.add(clay);

    // Particles for atmosphere
    const particlesGeo = new THREE.BufferGeometry();
    const particlesCount = 200;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = Math.random() * 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xccbbaa,
      size: 0.02,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Mouse events
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      pointerPosRef.current.set(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;

      const rect = container.getBoundingClientRect();
      mouseRef.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      // Apply deformation
      if (clayMeshRef.current && cameraRef.current) {
        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObject(clayMeshRef.current);

        if (intersects.length > 0) {
          const point = intersects[0].point;
          // Convert world point to clay local space
          const clayLocal = clayMeshRef.current.worldToLocal(point.clone());
          const clayHeight = state.clayHeight;
          const normalizedY = Math.max(0, Math.min(1, clayLocal.y / clayHeight));
          const profileIndex = Math.floor(normalizedY * (profileSegments - 1));

          if (profileIndex >= 0 && profileIndex < profileSegments) {
            const amount = state.toolSize * 0.015;
            const profile = profileRef.current;

            // Smooth deformation across neighboring points
            const spread = 3;
            for (let i = Math.max(0, profileIndex - spread); i <= Math.min(profileSegments - 1, profileIndex + spread); i++) {
              const dist = Math.abs(i - profileIndex) / (spread + 1);
              const weight = 1 - dist;
              const influence = amount * weight;

              switch (state.tool) {
                case 'push':
                  profile[i] = Math.max(0.2, profile[i] - influence);
                  break;
                case 'pull':
                  profile[i] = Math.min(2.0, profile[i] + influence);
                  break;
                case 'smooth':
                  // Average with neighbors
                  if (i > 0 && i < profileSegments - 1) {
                    const avg = (profile[i - 1] + profile[i + 1]) / 2;
                    profile[i] += (avg - profile[i]) * weight * 0.5;
                  }
                  break;
                case 'carve':
                  profile[i] = Math.max(0.15, profile[i] - influence * 1.5);
                  break;
              }
            }
            updateClayMesh();
          }
        }
      }

      pointerPosRef.current.set(e.clientX, e.clientY);
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerUp);

    // Handle resize
    const onResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      if (state.isSpinning && clayGroupRef.current) {
        clayGroupRef.current.rotation.y += state.wheelSpeed * 0.01;
      }

      // Gentle camera sway
      const time = Date.now() * 0.0005;
      if (cameraRef.current) {
        cameraRef.current.position.x = 4 + Math.sin(time) * 0.3;
        cameraRef.current.position.y = 2.5 + Math.cos(time * 0.7) * 0.2;
        cameraRef.current.lookAt(0, 1.5, 0);
      }

      // Animate particles
      particles.rotation.y += 0.0003;
      particles.rotation.x += 0.0001;

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerUp);
      window.removeEventListener('resize', onResize);
      if (renderer) {
        renderer.dispose();
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync wheel speed changes
  useEffect(() => {
    // wheel speed is read in animation loop from state
  }, [state.wheelSpeed]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
    />
  );
}