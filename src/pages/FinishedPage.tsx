import { useRef, useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import * as THREE from 'three';
import { usePottery } from '../context/PotteryContext';
import { getShapeData } from '../data/shapes';
import MusicPlayer from '../components/MusicPlayer';
import { useMusic } from '../context/MusicContext';

type BowlState = 'intact' | 'broken' | 'repaired';

// Generate irregular fracture angles (returns array of cumulative angles)
function generateFractureAngles(): number[] {
  const count = 7 + Math.floor(Math.random() * 3); // 7-9 fragments
  const raw: number[] = [];
  for (let i = 0; i < count; i++) {
    raw.push(0.5 + Math.random() * 1.5); // random weight between 0.5 and 2.0
  }
  const total = raw.reduce((a, b) => a + b, 0);
  const scale = (Math.PI * 2) / total;
  const angles: number[] = [0];
  let cum = 0;
  for (let i = 0; i < count - 1; i++) {
    cum += raw[i] * scale;
    angles.push(cum);
  }
  return angles; // includes 0 as first angle, last angle is < 2π
}

export default function FinishedPage() {
  const navigate = useNavigate();
  const { shape, profile, color } = usePottery();
  const { setPage } = useMusic();
  const shapeData = getShapeData(shape);
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [showContent, setShowContent] = useState(false);
  const [bowlState, setBowlState] = useState<BowlState>('intact');

  useEffect(() => { setPage('home'); }, [setPage]);

  // 3D refs
  const fragmentGroupsRef = useRef<THREE.Group[]>([]);
  const kintsugiLinesRef = useRef<THREE.Group[]>([]);
  const pedestalGroupRef = useRef<THREE.Group | null>(null);
  const bowlGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animIdRef = useRef<number>(0);
  const bowlMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  // Break the bowl
  const handleBreak = useCallback(() => {
    if (bowlState !== 'intact') return;
    setBowlState('broken');

    const fragments = fragmentGroupsRef.current;
    const count = fragments.length;
    fragments.forEach((group, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.PI / count;
      const dist = 1.5 + Math.random() * 0.8;
      const targetX = Math.cos(angle) * dist;
      const targetZ = Math.sin(angle) * dist;

      gsap.to(group.position, {
        x: targetX,
        z: targetZ,
        duration: 0.7,
        ease: 'power3.out',
      });
      gsap.to(group.rotation, {
        x: (Math.random() - 0.5) * 1.5,
        y: (Math.random() - 0.5) * 1.5,
        z: (Math.random() - 0.5) * 1.5,
        duration: 0.7,
        ease: 'power3.out',
      });
    });
  }, [bowlState]);

  // Repair with kintsugi
  const handleRepair = useCallback(() => {
    if (bowlState !== 'broken') return;
    setBowlState('repaired');

    const fragments = fragmentGroupsRef.current;
    fragments.forEach((group) => {
      gsap.to(group.position, {
        x: 0,
        z: 0,
        duration: 0.8,
        ease: 'back.out(1.5)',
      });
      gsap.to(group.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.8,
        ease: 'back.out(1.5)',
      });
    });

    // Show kintsugi lines after fragments return
    setTimeout(() => {
      kintsugiLinesRef.current.forEach((line) => {
        line.visible = true;
        gsap.fromTo(
          line.scale,
          { x: 0.5, y: 0.5, z: 0.5 },
          { x: 1, y: 1, z: 1, duration: 0.5, ease: 'power2.out' }
        );
      });
    }, 600);
  }, [bowlState]);

  const handleSave = useCallback(() => {
    // Placeholder for save functionality
  }, []);

  useEffect(() => {
    if (overlayRef.current) {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power3.out' });
    }
    setTimeout(() => setShowContent(true), 600);
  }, []);

  // 3D scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Convert context profile (radius array) to Vector2 points
    const bowlProfile: THREE.Vector2[] = profile.map((r, i) =>
      new THREE.Vector2(r, shapeData.profile[i][1])
    );

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#F5F0E8');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.5, 1.6, 3.5);
    camera.lookAt(0, 0.5, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#F5F0E8');
    const envLight = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 4),
      new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })
    );
    envLight.position.set(0, 3, 0);
    envScene.add(envLight);
    const envMap = pmremGenerator.fromScene(envScene, 0.04).texture;
    scene.environment = envMap;
    pmremGenerator.dispose();

    // Lighting
    scene.add(new THREE.AmbientLight('#fff8f0', 2.5));
    const key = new THREE.DirectionalLight('#ffffff', 5);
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
    const fill = new THREE.DirectionalLight('#ffe8d0', 2.5);
    fill.position.set(-3, 2, -2);
    scene.add(fill);
    const rimLight = new THREE.DirectionalLight('#ffffff', 3);
    rimLight.position.set(0, 1.5, -4);
    scene.add(rimLight);
    const topLight = new THREE.DirectionalLight('#ffffff', 2);
    topLight.position.set(0, 5, 1);
    scene.add(topLight);

    // Main bowl group (rotating)
    const bowlGroup = new THREE.Group();
    bowlGroupRef.current = bowlGroup;
    scene.add(bowlGroup);

    // Bowl material
    const bowlMat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 0.4,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
      flatShading: false,
    });
    bowlMatRef.current = bowlMat;

    // Create fragments with irregular angles
    const fragmentGroups: THREE.Group[] = [];
    const fractureAngles = generateFractureAngles();
    const fragmentCount = fractureAngles.length;

    for (let i = 0; i < fragmentCount; i++) {
      const fragGroup = new THREE.Group();
      const phiStart = fractureAngles[i];
      const phiEnd = i < fragmentCount - 1 ? fractureAngles[i + 1] : Math.PI * 2;
      const phiLength = phiEnd - phiStart;

      const fragGeo = new THREE.LatheGeometry(bowlProfile, 16, phiStart, phiLength);
      fragGeo.computeVertexNormals();

      const fragMesh = new THREE.Mesh(fragGeo, bowlMat);
      fragMesh.castShadow = true;
      fragMesh.receiveShadow = true;
      fragGroup.add(fragMesh);

      bowlGroup.add(fragGroup);
      fragmentGroups.push(fragGroup);
    }
    fragmentGroupsRef.current = fragmentGroups;

    // Kintsugi golden crack lines (hidden initially)
    const kintsugiLines: THREE.Group[] = [];
    const goldMat = new THREE.MeshBasicMaterial({
      color: '#FFD700',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < fragmentCount; i++) {
      const lineGroup = new THREE.Group();
      lineGroup.visible = false;
      const angle = fractureAngles[i];

      // Build a thin ribbon along the bowl profile at this angle
      // Each profile point becomes a tiny quad on the bowl surface
      const vertices: number[] = [];
      const indices: number[] = [];

      for (let j = 0; j < bowlProfile.length; j++) {
        const r = bowlProfile[j].x;
        const y = bowlProfile[j].y;
        if (r < 0.01) continue; // skip center points

        // Offset slightly outward from surface
        const r2 = r + 0.005;

        // Two vertices on either side of the crack line
        const perpAngle = 0.015; // small perpendicular offset for crack width
        const cosP = Math.cos(angle + perpAngle);
        const sinP = Math.sin(angle + perpAngle);
        const cosM = Math.cos(angle - perpAngle);
        const sinM = Math.sin(angle - perpAngle);

        vertices.push(
          r2 * cosP, y, r2 * sinP,  // left side
          r2 * cosM, y, r2 * sinM,  // right side
        );
      }

      const vCount = vertices.length / 3;
      for (let j = 0; j < vCount - 1; j++) {
        const a = j * 2;
        const b = j * 2 + 1;
        const c = (j + 1) * 2;
        const d = (j + 1) * 2 + 1;
        indices.push(a, c, b, b, c, d);
      }

      const crackGeo = new THREE.BufferGeometry();
      crackGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      crackGeo.setIndex(indices);
      crackGeo.computeVertexNormals();

      const crackMesh = new THREE.Mesh(crackGeo, goldMat);
      lineGroup.add(crackMesh);

      // Add a subtle glow line along the crack
      const glowMat = new THREE.MeshBasicMaterial({
        color: '#FFE4A0',
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const glowVertices: number[] = [];
      const glowIndices: number[] = [];
      const glowWidth = 0.03;

      for (let j = 0; j < bowlProfile.length; j++) {
        const r = bowlProfile[j].x;
        const y = bowlProfile[j].y;
        if (r < 0.01) continue;

        const r2 = r + 0.008;
        const cosP = Math.cos(angle + glowWidth);
        const sinP = Math.sin(angle + glowWidth);
        const cosM = Math.cos(angle - glowWidth);
        const sinM = Math.sin(angle - glowWidth);

        glowVertices.push(
          r2 * cosP, y, r2 * sinP,
          r2 * cosM, y, r2 * sinM,
        );
      }

      const gvCount = glowVertices.length / 3;
      for (let j = 0; j < gvCount - 1; j++) {
        const a = j * 2;
        const b = j * 2 + 1;
        const c = (j + 1) * 2;
        const d = (j + 1) * 2 + 1;
        glowIndices.push(a, c, b, b, c, d);
      }

      const glowGeo = new THREE.BufferGeometry();
      glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(glowVertices, 3));
      glowGeo.setIndex(glowIndices);
      glowGeo.computeVertexNormals();
      lineGroup.add(new THREE.Mesh(glowGeo, glowMat));

      bowlGroup.add(lineGroup);
      kintsugiLines.push(lineGroup);
    }
    kintsugiLinesRef.current = kintsugiLines;

    // Pedestal
    const pedestalGroup = new THREE.Group();
    pedestalGroupRef.current = pedestalGroup;
    const pedGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.4, 48);
    const pedMat = new THREE.MeshStandardMaterial({ color: '#6B5B4A', roughness: 0.5, metalness: 0.05 });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.y = -0.22;
    ped.receiveShadow = true;
    ped.castShadow = true;
    pedestalGroup.add(ped);
    const rimGeo = new THREE.TorusGeometry(0.55, 0.03, 16, 48);
    const rimMat2 = new THREE.MeshStandardMaterial({ color: '#5A4A3A', roughness: 0.3, metalness: 0.3 });
    const rimRing = new THREE.Mesh(rimGeo, rimMat2);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = -0.02;
    rimRing.receiveShadow = true;
    pedestalGroup.add(rimRing);
    bowlGroup.add(pedestalGroup);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(8, 8);
    const groundMat2 = new THREE.MeshStandardMaterial({ color: '#F5F0E8', roughness: 0.9, metalness: 0 });
    const ground = new THREE.Mesh(groundGeo, groundMat2);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.42;
    ground.receiveShadow = true;
    scene.add(ground);

    // Animation
    const animate = () => {
      animIdRef.current = requestAnimationFrame(animate);
      if (bowlGroupRef.current) {
        bowlGroupRef.current.rotation.y += 0.003;
      }
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animIdRef.current);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="w-full h-screen flex flex-col relative" style={{ backgroundColor: '#F5F0E8' }}>
      <div ref={containerRef} className="absolute inset-0" />

      <div ref={overlayRef} className="relative z-10 flex h-full">
        {/* Left: 3D scene (empty, just for layout) */}
        <div className="flex-1" />

        {/* Right: buttons */}
        <div className="w-56 flex flex-col items-center justify-center gap-5 pr-8 pointer-events-auto">
          {showContent && (
            <>
              <h1
                className="text-[clamp(2rem,4vw,3rem)] font-normal tracking-[0.08em] mb-2 text-center"
                style={{ fontFamily: 'Georgia, "Noto Serif SC", "STSong", serif', color: '#4A3728' }}
              >
                独一无二
              </h1>

              {/* Save */}
              <button
                onClick={handleSave}
                className="w-full py-3 px-5 rounded-xl text-sm font-medium tracking-wider
                           transition-all duration-300 cursor-pointer"
                style={{
                  backgroundColor: '#E07B3C',
                  border: 'none',
                  color: '#fff',
                  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                }}
              >
                💾 保存作品
              </button>

              {/* Break */}
              <button
                onClick={handleBreak}
                disabled={bowlState !== 'intact'}
                className="w-full py-3 px-5 rounded-xl text-sm font-medium tracking-wider
                           transition-all duration-300"
                style={{
                  backgroundColor: bowlState === 'intact' ? '#C44A3A' : '#D0C8BB',
                  border: 'none',
                  color: bowlState === 'intact' ? '#fff' : '#999',
                  cursor: bowlState === 'intact' ? 'pointer' : 'not-allowed',
                  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                }}
              >
                💥 打碎作品
              </button>

              {/* Repair */}
              <button
                onClick={handleRepair}
                disabled={bowlState !== 'broken'}
                className="w-full py-3 px-5 rounded-xl text-sm font-medium tracking-wider
                           transition-all duration-300"
                style={{
                  backgroundColor: bowlState === 'broken' ? '#C8960C' : '#D0C8BB',
                  border: 'none',
                  color: bowlState === 'broken' ? '#fff' : '#999',
                  cursor: bowlState === 'broken' ? 'pointer' : 'not-allowed',
                  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                }}
              >
                ✨ 修补作品
              </button>

              {/* Divider */}
              <div className="w-full h-px my-1" style={{ backgroundColor: '#E8E0D5' }} />

              {/* 重新制作 */}
              <button
                onClick={() => navigate('/workspace')}
                className="w-full py-3 px-5 rounded-xl text-sm font-medium tracking-wider
                           transition-all duration-300 cursor-pointer"
                style={{
                  backgroundColor: '#E07B3C',
                  border: 'none',
                  color: '#fff',
                  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                }}
              >
                🏺 重新制作
              </button>

              {/* 返回首页 */}
              <button
                onClick={() => navigate('/')}
                className="w-full py-3 px-5 rounded-xl text-sm font-medium tracking-wider
                           transition-all duration-300 cursor-pointer"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #D0C8BB',
                  color: '#8B7D6B',
                  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                }}
              >
                🏠 返回首页
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-8 py-5 pointer-events-auto">
        <Link
          to="/"
          className="text-lg font-bold tracking-widest no-underline"
          style={{ fontFamily: 'Georgia, "Noto Serif SC", "SimSun", serif', color: '#5D4E37' }}
        >
          指尖陶艺
        </Link>
        <span className="text-sm tracking-wide" style={{ color: '#8B7D6B' }}>成品</span>
      </div>
      <MusicPlayer />
    </div>
  );
}