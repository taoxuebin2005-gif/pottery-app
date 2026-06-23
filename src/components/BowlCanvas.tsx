import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { type ShapeType, type ToolType, getShapeProfile, getShapeData } from '../data/shapes';

interface BowlCanvasProps {
  shape: ShapeType;
  tool: ToolType;
  color: string;
  profile: number[];
  onProfileChange: (profile: number[]) => void;
}

function buildGeometry(profile: number[], shapeData: ReturnType<typeof getShapeData>): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < profile.length; i++) {
    points.push(new THREE.Vector2(profile[i], shapeData.profile[i][1]));
  }
  const geo = new THREE.LatheGeometry(points, 64);
  geo.computeVertexNormals();
  return geo;
}

export default function BowlCanvas({ shape, tool, color, profile, onProfileChange }: BowlCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const bowlGroupRef = useRef<THREE.Group | null>(null);
  const bowlMeshRef = useRef<THREE.Mesh | null>(null);
  const profileRef = useRef<number[]>(profile);
  const shapeDataRef = useRef(getShapeData(shape));
  const isDraggingRef = useRef(false);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const prevMouseRef = useRef(new THREE.Vector2());
  const animIdRef = useRef<number>(0);
  const toolRef = useRef<ToolType>(tool);
  const deformDirRef = useRef<'push' | 'pull' | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  // Sync profile from props
  useEffect(() => {
    profileRef.current = [...profile];
  }, [profile]);

  useEffect(() => {
    toolRef.current = tool;
  }, [tool]);

  // Update shape data when shape changes
  useEffect(() => {
    const newData = getShapeData(shape);
    shapeDataRef.current = newData;
    const newProfile = getShapeProfile(shape);
    profileRef.current = newProfile;
    onProfileChange(newProfile);

    const bowl = bowlMeshRef.current;
    const group = bowlGroupRef.current;
    if (!bowl || !group) return;

    const newGeo = buildGeometry(newProfile, newData);
    const mat = bowl.material as THREE.MeshStandardMaterial;
    group.remove(bowl);
    bowl.geometry.dispose();
    const newBowl = new THREE.Mesh(newGeo, mat);
    newBowl.castShadow = true;
    newBowl.receiveShadow = true;
    group.add(newBowl);
    bowlMeshRef.current = newBowl;
  }, [shape]);

  // Update material color
  useEffect(() => {
    const bowl = bowlMeshRef.current;
    if (!bowl) return;
    const mat = bowl.material as THREE.MeshStandardMaterial;
    mat.color.set(color);
  }, [color]);

  const updateBowlMesh = useCallback(() => {
    const bowl = bowlMeshRef.current;
    const group = bowlGroupRef.current;
    if (!bowl || !group) return;

    const newGeo = buildGeometry(profileRef.current, shapeDataRef.current);
    const mat = bowl.material as THREE.MeshStandardMaterial;

    group.remove(bowl);
    bowl.geometry.dispose();

    const newBowl = new THREE.Mesh(newGeo, mat);
    newBowl.castShadow = true;
    newBowl.receiveShadow = true;
    group.add(newBowl);
    bowlMeshRef.current = newBowl;
  }, []);

  const initScene = useCallback((container: HTMLDivElement) => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EDE4D8');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.5, 1.6, 3.5);
    camera.lookAt(0, 0.5, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    scene.add(new THREE.AmbientLight('#fff5eb', 2.5));
    const key = new THREE.DirectionalLight('#ffffff', 4);
    key.position.set(5, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0001;
    scene.add(key);
    const fill = new THREE.DirectionalLight('#ffe0c0', 2);
    fill.position.set(-3, 2, -2);
    scene.add(fill);
    const rimLight = new THREE.DirectionalLight('#ffffff', 2.5);
    rimLight.position.set(0, 1.2, -4);
    scene.add(rimLight);

    // Bowl group
    const bowlGroup = new THREE.Group();
    bowlGroupRef.current = bowlGroup;
    scene.add(bowlGroup);

    // Initial bowl
    const shapeData = shapeDataRef.current;
    const bowlGeo = buildGeometry(profileRef.current, shapeData);
    const bowlMat = new THREE.MeshStandardMaterial({
      color: '#C4A77D',
      roughness: 0.55,
      metalness: 0.05,
      flatShading: false,
    });
    const bowl = new THREE.Mesh(bowlGeo, bowlMat);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    bowlGroup.add(bowl);
    bowlMeshRef.current = bowl;

    // Wheel
    const wheelGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.06, 64);
    const wheel = new THREE.Mesh(wheelGeo, new THREE.MeshStandardMaterial({ color: '#8B7D6B', roughness: 0.3, metalness: 0.5 }));
    wheel.position.y = -0.04;
    wheel.receiveShadow = true;
    wheel.castShadow = true;
    bowlGroup.add(wheel);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshStandardMaterial({ color: '#EDE4D8', roughness: 0.9, metalness: 0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    // Pointer events
    const getCanvasPos = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = getCanvasPos(e);
      prevMouseRef.current.set(pos.x, pos.y);
      mouseRef.current.set(pos.x, pos.y);
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const target = bowlMeshRef.current;
      if (!target) return;
      if (raycasterRef.current.intersectObject(target).length > 0) {
        isDraggingRef.current = true;
        deformDirRef.current = null;
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = getCanvasPos(e);
      prevMouseRef.current.copy(mouseRef.current);
      mouseRef.current.set(pos.x, pos.y);
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const target = bowlMeshRef.current;

      if (!isDraggingRef.current) {
        if (target) {
          const hits = raycasterRef.current.intersectObject(target);
          if (hits.length > 0) {
            renderer.domElement.style.cursor = 'grab';
            // Show direction indicator
            if (indicatorRef.current) {
              const rect = container.getBoundingClientRect();
              indicatorRef.current.style.left = `${e.clientX - rect.left}px`;
              indicatorRef.current.style.top = `${e.clientY - rect.top - 35}px`;
              indicatorRef.current.style.opacity = '1';
              const dx = pos.x;
              const dy = pos.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 0.3) {
                indicatorRef.current.textContent = '推';
                indicatorRef.current.style.color = '#E07B3C';
              } else {
                indicatorRef.current.textContent = '拉';
                indicatorRef.current.style.color = '#7B8DBF';
              }
            }
          } else {
            renderer.domElement.style.cursor = 'default';
            if (indicatorRef.current) {
              indicatorRef.current.style.opacity = '0';
            }
          }
        }
        return;
      }

      if (!target) return;
      const intersects = raycasterRef.current.intersectObject(target);
      if (intersects.length > 0) {
        applyDeformation(intersects[0].point);
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
      deformDirRef.current = null;
      renderer.domElement.style.cursor = 'grab';
      if (indicatorRef.current) {
        indicatorRef.current.style.opacity = '0';
      }
    };

    const applyDeformation = (worldPoint: THREE.Vector3) => {
      const bowl = bowlMeshRef.current;
      if (!bowl) return;
      if (toolRef.current !== 'knead') return;

      // Determine direction: moving toward center = push, away = pull
      const dx = mouseRef.current.x - prevMouseRef.current.x;
      const dy = mouseRef.current.y - prevMouseRef.current.y;
      const moveDist = Math.sqrt(dx * dx + dy * dy);
      if (moveDist < 0.0005) return; // ignore tiny movements

      // Vector from center (0,0 in screen space) to current mouse
      const toCenterX = -mouseRef.current.x;
      const toCenterY = -mouseRef.current.y;
      const dot = dx * toCenterX + dy * toCenterY;

      // dot > 0: moving toward center → push (shrink)
      // dot < 0: moving away from center → pull (expand)
      const isPush = dot > 0;
      deformDirRef.current = isPush ? 'push' : 'pull';

      const localPoint = bowl.worldToLocal(worldPoint.clone());
      const data = shapeDataRef.current;
      const totalHeight = data.profile[data.outerCount - 1][1];
      const normalizedY = localPoint.y / totalHeight;

      const outerCount = data.outerCount;
      const floatIndex = normalizedY * (outerCount - 1);
      const centerIndex = Math.round(floatIndex);

      const minIdx = 3;
      const maxIdx = outerCount - 2;
      if (centerIndex < minIdx || centerIndex > maxIdx) return;

      // Deformation amount proportional to movement
      const baseAmount = moveDist * 0.15;
      const spreadRadius = 2;
      const prof = profileRef.current;
      const totalLen = prof.length;

      let changed = false;
      for (let i = Math.max(minIdx, centerIndex - spreadRadius); i <= Math.min(maxIdx, centerIndex + spreadRadius); i++) {
        const dist = Math.abs(i - centerIndex) / (spreadRadius + 1);
        const weight = 1 - dist * dist;
        const amount = baseAmount * weight;

        const original = data.profile[i][0];
        const newVal = isPush ? prof[i] - amount : prof[i] + amount;

        const minLimit = original * 0.55;
        const maxLimit = original * 1.25;
        if (newVal >= minLimit && newVal <= maxLimit) {
          const delta = prof[i] - newVal;
          prof[i] = newVal;

          const innerIdx = i < outerCount - 1 ? outerCount + (outerCount - 2 - i) : -1;
          if (innerIdx > outerCount + 1 && innerIdx < totalLen - 2) {
            prof[innerIdx] -= delta * 0.85;
          }
          changed = true;
        }
      }

      if (changed) {
        onProfileChange([...prof]);
        updateBowlMesh();
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const animate = () => {
      animIdRef.current = requestAnimationFrame(animate);
      if (bowlGroupRef.current) bowlGroupRef.current.rotation.y += 0.005;
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return { onPointerDown, onPointerMove, onPointerUp };
  }, [updateBowlMesh, onProfileChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cleanupFns: { onPointerDown: (e: PointerEvent) => void; onPointerMove: (e: PointerEvent) => void; onPointerUp: () => void } | null = null;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0 && !rendererRef.current) {
        cleanupFns = initScene(container);
      } else if (rendererRef.current && cameraRef.current) {
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (cleanupFns) {
        container.removeEventListener('pointerdown', cleanupFns.onPointerDown);
        container.removeEventListener('pointermove', cleanupFns.onPointerMove);
        window.removeEventListener('pointerup', cleanupFns.onPointerUp);
      }
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        if (rendererRef.current.domElement.parentNode) {
          container.removeChild(rendererRef.current.domElement);
        }
      }
    };
  }, [initScene]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 rounded-2xl overflow-hidden"
      style={{ backgroundColor: '#EDE4D8', touchAction: 'none' }}
    >
      {/* Direction indicator */}
      <div
        ref={indicatorRef}
        className="absolute pointer-events-none text-sm font-bold tracking-wider
                   transition-opacity duration-150"
        style={{
          opacity: 0,
          fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
          textShadow: '0 0 6px rgba(255,255,255,0.8)',
          transform: 'translate(-50%, -50%)',
        }}
      >
        推
      </div>
    </div>
  );
}