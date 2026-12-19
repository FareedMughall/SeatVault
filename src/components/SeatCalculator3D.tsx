'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PlatformName } from '../types/marketplace';

export interface CalculatorBarSpec {
  platform: PlatformName;
  retailMonthlyUsd: number;
  sharedMonthlyUsd: number;
  selected: boolean;
}

interface SeatCalculator3DProps {
  mode: 'buyer' | 'seller';
  tools: CalculatorBarSpec[];
  spareSeats: number;
  isDark: boolean;
}

type CameraPreset = 'iso' | 'elevation' | 'overhead';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; label: string }> = {
  iso: { pos: [4.75, 3.35, 5.45], label: 'Isometric' },
  elevation: { pos: [0.1, 1.95, 6.85], label: 'Elevation' },
  overhead: { pos: [0.05, 7.1, 3.1], label: 'Overhead' },
};

function createStageGridTexture(isDark: boolean): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      20,
      width / 2,
      height / 2,
      460
    );
    glow.addColorStop(
      0,
      isDark ? 'rgba(0, 82, 255, 0.22)' : 'rgba(0, 82, 255, 0.1)'
    );
    glow.addColorStop(1, 'rgba(0, 82, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = 0; x <= width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.5)' : 'rgba(0, 82, 255, 0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, width - 36, height - 36);

    for (let i = 0; i < 6; i += 1) {
      const cx = 102 + i * 164;
      ctx.strokeStyle = isDark ? 'rgba(147, 197, 253, 0.55)' : 'rgba(0, 82, 255, 0.42)';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.arc(cx, height / 2, 46, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export const SeatCalculator3D: React.FC<SeatCalculator3DProps> = ({
  mode,
  tools,
  spareSeats,
  isDark,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('iso');
  const [hudOpen, setHudOpen] = useState<boolean>(true);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const stateRef = useRef({
    mode,
    tools,
    spareSeats,
    isDark,
    camTarget: new THREE.Vector3(...CAMERA_PRESETS.iso.pos),
    camAnimating: false,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.tools = tools;
    stateRef.current.spareSeats = spareSeats;
  }, [mode, tools, spareSeats]);

  useEffect(() => {
    stateRef.current.isDark = isDark;
  }, [isDark]);

  const handleCameraPreset = (next: CameraPreset) => {
    setPreset(next);
    stateRef.current.camTarget.set(...CAMERA_PRESETS[next].pos);
    stateRef.current.camAnimating = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let isLoopActive = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const onContextLost = (e: Event) => e.preventDefault();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });

      const isSoftwareGl = (() => {
        try {
          const gl = renderer!.getContext();
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || '');
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return false;
        }
      })();

      const width = Math.max(container.clientWidth, 300);
      const height = Math.max(container.clientHeight, 320);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const canvasEl = renderer.domElement;
      canvasEl.style.display = 'block';
      canvasEl.style.width = '100%';
      canvasEl.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(canvasEl);
      canvasEl.addEventListener('webglcontextlost', onContextLost, false);

      const scene = new THREE.Scene();
      const darkBg = new THREE.Color(0x0a0f1e);
      const lightBg = new THREE.Color(0xeaf0fa);
      scene.background = stateRef.current.isDark ? darkBg.clone() : lightBg.clone();
      scene.fog = new THREE.FogExp2(
        stateRef.current.isDark ? 0x0a0f1e : 0xeaf0fa,
        0.028
      );

      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();
      } catch {
        // Fallback cleanly to studio lights
      }

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
      camera.position.set(...CAMERA_PRESETS.iso.pos);

      controls = new OrbitControls(camera, canvasEl);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.075;
      controls.minPolarAngle = 0.25;
      controls.maxPolarAngle = Math.PI / 2 - 0.12;
      controls.target.set(0, 0.92, 0);
      controls.update();

      const onControlStart = () => {
        stateRef.current.camAnimating = false;
      };
      controls.addEventListener('start', onControlStart);

      // High-Contrast 3-Point Studio Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x1e293b, 1.35);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.7);
      keyLight.position.set(6.0, 9.5, 6.0);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 25;
        keyLight.shadow.camera.left = -5.5;
        keyLight.shadow.camera.right = 5.5;
        keyLight.shadow.camera.top = 5.5;
        keyLight.shadow.camera.bottom = -5.5;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 2.2);
      rimLight.position.set(-6.0, 4.2, -4.5);
      scene.add(rimLight);

      // High-Contrast PBR Material Library
      const plinthMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.isDark ? 0x172033 : 0xd0dbed,
        metalness: 0.26,
        roughness: 0.66,
      });
      const socketMat = new THREE.MeshPhysicalMaterial({
        color: stateRef.current.isDark ? 0x334155 : 0x64748b,
        metalness: 0.82,
        roughness: 0.26,
        envMapIntensity: 1.4,
      });
      const retailGlassMat = new THREE.MeshPhysicalMaterial({
        color: stateRef.current.isDark ? 0x94a3b8 : 0x64748b,
        metalness: 0.14,
        roughness: 0.1,
        transparent: true,
        opacity: 0.34,
        ior: 1.54,
        reflectivity: 0.95,
        clearcoat: 1.0,
        envMapIntensity: 1.5,
        depthWrite: false,
      });
      const retailEdgeMat = new THREE.LineBasicMaterial({
        color: stateRef.current.isDark ? 0x93c5fd : 0x3b82f6,
        transparent: true,
        opacity: 0.58,
      });
      const activeBuyerMat = new THREE.MeshPhysicalMaterial({
        color: 0x0052ff,
        metalness: 0.54,
        roughness: 0.18,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
        emissive: 0x0038b8,
        emissiveIntensity: 0.55,
        envMapIntensity: 1.5,
      });
      const activeSellerMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        metalness: 0.52,
        roughness: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        emissive: 0x047857,
        emissiveIntensity: 0.58,
        envMapIntensity: 1.5,
      });
      const inactiveMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.isDark ? 0x2c3a52 : 0x94a3b8,
        metalness: 0.35,
        roughness: 0.65,
      });
      const platinumTrimMat = new THREE.MeshPhysicalMaterial({
        color: 0xf1f5f9,
        metalness: 0.88,
        roughness: 0.16,
        clearcoat: 0.5,
        envMapIntensity: 1.5,
      });
      const caliperMat = new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x2563eb,
        emissiveIntensity: 1.25,
        metalness: 0.45,
        roughness: 0.18,
      });

      materials.push(
        plinthMat,
        socketMat,
        retailGlassMat,
        retailEdgeMat,
        activeBuyerMat,
        activeSellerMat,
        inactiveMat,
        platinumTrimMat,
        caliperMat
      );

      // =========================================================================
      // 1. ARCHITECTURAL BASE PLINTH WITH ENGRAVED GRID
      // =========================================================================
      const stageGroup = new THREE.Group();
      scene.add(stageGroup);

      const plinthShape = createRoundedRectShape(7.0, 3.0, 0.32);
      const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
        depth: 0.26,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
      });
      plinthGeo.rotateX(Math.PI / 2);
      plinthGeo.center();
      geometries.push(plinthGeo);

      const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
      plinthMesh.position.y = -0.18;
      plinthMesh.receiveShadow = !isSoftwareGl;
      stageGroup.add(plinthMesh);

      const gridTexDark = createStageGridTexture(true);
      const gridTexLight = createStageGridTexture(false);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      gridTexDark.anisotropy = maxAniso;
      gridTexLight.anisotropy = maxAniso;
      textures.push(gridTexDark, gridTexLight);

      const gridGeo = new THREE.PlaneGeometry(6.8, 2.8);
      geometries.push(gridGeo);
      const gridMat = new THREE.MeshBasicMaterial({
        map: stateRef.current.isDark ? gridTexDark : gridTexLight,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      materials.push(gridMat);
      const gridPlane = new THREE.Mesh(gridGeo, gridMat);
      gridPlane.rotation.x = -Math.PI / 2;
      gridPlane.position.y = 0.015;
      stageGroup.add(gridPlane);

      // =========================================================================
      // 2. SIX COMPOSITE ARCHITECTURAL PLATFORM MONUMENTS
      // =========================================================================
      const socketGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.09, 6);
      const retailGeo = new THREE.BoxGeometry(0.56, 1.0, 0.38);
      retailGeo.translate(0, 0.5, 0);
      const retailEdgesGeo = new THREE.EdgesGeometry(retailGeo);

      const sharedGeo = new THREE.BoxGeometry(0.48, 1.0, 0.38);
      sharedGeo.translate(0, 0.5, 0);
      const capGeo = new THREE.BoxGeometry(0.52, 0.05, 0.42);
      const caliperGeo = new THREE.TorusGeometry(0.34, 0.024, 12, 32);

      const discShape = createRoundedRectShape(0.56, 0.46, 0.08);
      const discGeo = new THREE.ExtrudeGeometry(discShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      discGeo.rotateX(Math.PI / 2);
      discGeo.center();

      geometries.push(
        socketGeo,
        retailGeo,
        retailEdgesGeo,
        sharedGeo,
        capGeo,
        caliperGeo,
        discGeo
      );

      interface TowerRig {
        group: THREE.Group;
        retailPivot: THREE.Group;
        retailCap: THREE.Mesh;
        coreMesh: THREE.Mesh;
        coreCap: THREE.Mesh;
        caliperRing: THREE.Mesh;
        seatDiscs: THREE.Mesh[];
        retailScaleY: number;
        coreScaleY: number;
        caliperY: number;
        discY: number[];
        discScale: number[];
      }

      const towers: TowerRig[] = [];
      const spacing = 1.08;
      const startX = -((6 - 1) * spacing) / 2;

      for (let i = 0; i < 6; i += 1) {
        const g = new THREE.Group();
        g.position.set(startX + i * spacing, 0.02, 0);

        const socket = new THREE.Mesh(socketGeo, socketMat);
        socket.position.y = 0.045;
        socket.receiveShadow = !isSoftwareGl;
        g.add(socket);

        const retailPivot = new THREE.Group();
        retailPivot.position.set(0, 0.09, -0.24);
        const retailMesh = new THREE.Mesh(retailGeo, retailGlassMat);
        retailMesh.renderOrder = 4;
        const retailEdges = new THREE.LineSegments(retailEdgesGeo, retailEdgeMat);
        retailEdges.renderOrder = 5;
        retailPivot.add(retailMesh, retailEdges);
        g.add(retailPivot);

        const retailCap = new THREE.Mesh(capGeo, platinumTrimMat);
        retailCap.position.set(0, 1.09, -0.24);
        g.add(retailCap);

        const coreMesh = new THREE.Mesh(sharedGeo, activeBuyerMat);
        coreMesh.position.set(0, 0.09, 0.24);
        coreMesh.castShadow = !isSoftwareGl;
        coreMesh.receiveShadow = !isSoftwareGl;
        g.add(coreMesh);

        const coreCap = new THREE.Mesh(capGeo, platinumTrimMat);
        coreCap.position.set(0, 0.59, 0.24);
        g.add(coreCap);

        const caliperRing = new THREE.Mesh(caliperGeo, caliperMat);
        caliperRing.rotation.x = Math.PI / 2;
        caliperRing.position.set(0, 0.85, 0);
        g.add(caliperRing);

        const seatDiscs: THREE.Mesh[] = [];
        for (let s = 0; s < 5; s += 1) {
          const disc = new THREE.Mesh(discGeo, activeSellerMat);
          disc.position.set(0, 0.25 + s * 0.22, 0.24);
          disc.scale.setScalar(0.001);
          disc.castShadow = !isSoftwareGl;
          g.add(disc);
          seatDiscs.push(disc);
        }

        stageGroup.add(g);
        towers.push({
          group: g,
          retailPivot,
          retailCap,
          coreMesh,
          coreCap,
          caliperRing,
          seatDiscs,
          retailScaleY: 0.3,
          coreScaleY: 0.25,
          caliperY: 0.55,
          discY: [0.2, 0.2, 0.2, 0.2, 0.2],
          discScale: [0.001, 0.001, 0.001, 0.001, 0.001],
        });
      }

      const _targetBg = new THREE.Color();
      let lastTime = performance.now();
      let lastDarkApplied = stateRef.current.isDark;

      const renderFrame = (dt: number, elapsed: number) => {
        if (!renderer || !controls) return;
        const st = stateRef.current;

        if (lastDarkApplied !== st.isDark) {
          lastDarkApplied = st.isDark;
          gridMat.map = st.isDark ? gridTexDark : gridTexLight;
          gridMat.needsUpdate = true;
          plinthMat.color.setHex(st.isDark ? 0x172033 : 0xd0dbed);
          socketMat.color.setHex(st.isDark ? 0x334155 : 0x64748b);
          inactiveMat.color.setHex(st.isDark ? 0x2c3a52 : 0x94a3b8);
          retailEdgeMat.color.setHex(st.isDark ? 0x93c5fd : 0x3b82f6);
        }

        _targetBg.copy(st.isDark ? darkBg : lightBg);
        if (scene.background instanceof THREE.Color) {
          scene.background.lerp(_targetBg, 1 - Math.exp(-6 * dt));
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(_targetBg, 1 - Math.exp(-6 * dt));
        }

        if (st.camAnimating) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            st.camTarget.x,
            4.8,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            st.camTarget.y,
            4.8,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            st.camTarget.z,
            4.8,
            dt
          );
          if (camera.position.distanceTo(st.camTarget) < 0.03) {
            st.camAnimating = false;
          }
        }

        stageGroup.rotation.y = Math.sin(elapsed * 0.32) * 0.05;

        const maxUsd = 105;
        for (let i = 0; i < towers.length; i += 1) {
          const rig = towers[i];
          const spec = st.tools[i];
          if (!spec) continue;

          const isSel = spec.selected;
          const retailH = isSel
            ? Math.max(0.4, (spec.retailMonthlyUsd / maxUsd) * 2.65)
            : 0.16;

          const coreH = isSel
            ? st.mode === 'buyer'
              ? Math.max(0.28, (spec.sharedMonthlyUsd / maxUsd) * 2.65)
              : Math.max(
                  0.32,
                  Math.min(2.75, ((spec.sharedMonthlyUsd * st.spareSeats) / maxUsd) * 2.15)
                )
            : 0.14;

          rig.retailScaleY = THREE.MathUtils.damp(rig.retailScaleY, retailH, 6.2, dt);
          rig.coreScaleY = THREE.MathUtils.damp(rig.coreScaleY, coreH, 6.5, dt);

          rig.retailPivot.scale.y = rig.retailScaleY;
          rig.retailCap.position.y = 0.09 + rig.retailScaleY + 0.025;
          rig.retailCap.visible = isSel;

          rig.coreMesh.scale.y = rig.coreScaleY;
          rig.coreCap.position.y = 0.09 + rig.coreScaleY + 0.025;
          rig.coreCap.visible = isSel;

          rig.coreMesh.material = !isSel
            ? inactiveMat
            : st.mode === 'buyer'
              ? activeBuyerMat
              : activeSellerMat;

          const showCaliper = isSel && st.mode === 'buyer';
          rig.caliperRing.visible = showCaliper;
          if (showCaliper) {
            const midY =
              0.09 +
              rig.coreScaleY +
              (rig.retailScaleY - rig.coreScaleY) * 0.54 +
              Math.sin(elapsed * 2.1 + i * 0.8) * 0.04;
            rig.caliperY = THREE.MathUtils.damp(rig.caliperY, midY, 6, dt);
            rig.caliperRing.position.y = rig.caliperY;
            rig.caliperRing.rotation.z = elapsed * 0.75 + i;
          }

          for (let s = 0; s < 5; s += 1) {
            const disc = rig.seatDiscs[s];
            const discActive = isSel && st.mode === 'seller' && s < st.spareSeats;
            const targetS = discActive ? 1.0 : 0.001;
            const targetY = discActive
              ? 0.09 +
                rig.coreScaleY +
                0.22 +
                s * 0.22 +
                Math.sin(elapsed * 1.9 + i * 0.7 + s * 0.55) * 0.03
              : 0.16;

            rig.discScale[s] = THREE.MathUtils.damp(rig.discScale[s], targetS, 7.2, dt);
            rig.discY[s] = THREE.MathUtils.damp(rig.discY[s], targetY, 6.4, dt);

            disc.scale.setScalar(rig.discScale[s]);
            disc.position.y = rig.discY[s];
            disc.rotation.y = elapsed * 0.45 + s * 0.28;
            disc.visible = rig.discScale[s] > 0.02;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      };

      const afterDraw = (cb: () => void) => {
        if (!renderer || disposed || !isLoopActive) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || !isLoopActive) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed || !isLoopActive) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderFrame(dt, now * 0.001);

        if (disposed || !isLoopActive) return;
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const startLoop = () => {
        if (disposed || isLoopActive) return;
        isLoopActive = true;
        lastTime = performance.now();
        tick();
      };

      const stopLoop = () => {
        isLoopActive = false;
        if (frameId) {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          frameId = 0;
        }
      };

      startLoop();

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || disposed) return;
          if (entry.isIntersecting) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(container);

      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed || !renderer) return;
        const w = Math.max(Math.floor(entry.contentRect.width), 280);
        const h = Math.max(Math.floor(entry.contentRect.height), 300);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        renderFrame(0.016, performance.now() * 0.001);
      });
      resizeObserver.observe(container);
    } catch {
      setWebglFailed(true);
    }

    return () => {
      disposed = true;
      isLoopActive = false;
      if (frameId) {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      }
      observer?.disconnect();
      resizeObserver?.disconnect();
      controls?.dispose();
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT?.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[350px] sm:h-[395px] rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/[0.09] bg-[#EAF0FA] dark:bg-[#0A0F1E] select-none">
      {!webglFailed ? (
        <div
          ref={mountRef}
          aria-label="Interactive Seat Stack & Savings Visualizer — drag to orbit"
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="w-full h-full flex items-end justify-center gap-3 p-8">
          {tools.map((tool) => {
            const hPct = Math.max(
              18,
              Math.round(
                ((mode === 'buyer'
                  ? tool.sharedMonthlyUsd
                  : tool.sharedMonthlyUsd * spareSeats) /
                  110) *
                  100
              )
            );
            return (
              <div
                key={tool.platform}
                className="flex-1 h-full flex flex-col justify-end items-center gap-1.5"
              >
                <div
                  style={{ height: `${tool.selected ? Math.min(100, hPct) : 12}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    tool.selected
                      ? mode === 'buyer'
                        ? 'bg-[#0052FF]'
                        : 'bg-emerald-500'
                      : 'bg-slate-400/30'
                  }`}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Clean Top Legend Strip */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10 text-[11px]">
        <div className="px-2.5 py-1.5 rounded-lg bg-white/92 dark:bg-[#0C111E]/90 border border-slate-200/90 dark:border-white/[0.1] flex items-center gap-3 text-slate-700 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-slate-400/70" />
            <span>Retail Glass</span>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-xs ${
                mode === 'buyer' ? 'bg-[#0052FF]' : 'bg-emerald-500'
              }`}
            />
            <span>{mode === 'buyer' ? 'Shared Seat' : `${spareSeats}x Seat Stack`}</span>
          </span>
        </div>

        <div className="hidden sm:block px-2.5 py-1.5 rounded-lg bg-white/88 dark:bg-[#0C111E]/88 border border-slate-200/80 dark:border-white/[0.08] font-mono-tabular text-slate-500 dark:text-slate-400">
          Drag to orbit
        </div>
      </div>

      {/* Collapsible Bottom Camera Control Bar */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudOpen((prev) => !prev)}
          aria-label={hudOpen ? 'Hide camera controls' : 'Show camera controls'}
          className="mb-1 px-2.5 py-0.5 rounded-md bg-white/92 dark:bg-[#0D1220]/92 border border-slate-200/90 dark:border-white/[0.1] text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1"
        >
          {hudOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          <span>{hudOpen ? 'Hide View' : 'Camera'}</span>
        </button>

        {hudOpen && (
          <div className="p-1 rounded-lg bg-white/94 dark:bg-[#0D1220]/94 border border-slate-200/90 dark:border-white/[0.1] inline-flex items-center gap-1">
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCameraPreset(key)}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0052FF] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
