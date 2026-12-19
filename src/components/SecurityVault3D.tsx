'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RefreshCw, RotateCcw } from 'lucide-react';

export type SecurityStageId = 'escrow' | 'rotation' | 'reputation';

interface SecurityVault3DProps {
  activeStage: SecurityStageId;
  isDark: boolean;
  rotationPulse: number;
  onTriggerRotation: () => void;
}

const STAGE_CAMERA_TARGETS: Record<
  SecurityStageId,
  { pos: [number, number, number]; explode: number; label: string }
> = {
  escrow: {
    pos: [3.6, 2.25, 4.15],
    explode: 0.35,
    label: 'Escrow Vault Containment',
  },
  rotation: {
    pos: [4.25, 1.25, 3.65],
    explode: 0.62,
    label: 'Concentric Cipher Gimbals',
  },
  reputation: {
    pos: [3.1, 3.2, 3.9],
    explode: 0.48,
    label: 'Coaxial Identity Seal',
  },
};

function createHexShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createDialTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    // Subtle radial under-glow on plinth surface
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 228);
    glow.addColorStop(
      0,
      isDark ? 'rgba(0, 82, 255, 0.32)' : 'rgba(0, 82, 255, 0.16)'
    );
    glow.addColorStop(
      0.6,
      isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)'
    );
    glow.addColorStop(1, 'rgba(0, 82, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.48)' : 'rgba(0, 82, 255, 0.35)';
    ctx.lineWidth = 1.75;
    [136, 186, 224].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const r0 = major ? 194 : 206;
      const r1 = 220;
      ctx.strokeStyle = major
        ? isDark
          ? 'rgba(147, 197, 253, 0.85)'
          : 'rgba(0, 82, 255, 0.68)'
        : isDark
          ? 'rgba(148, 163, 184, 0.34)'
          : 'rgba(51, 65, 85, 0.25)';
      ctx.lineWidth = major ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
      ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      10,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(3, 7, 18, 0.62)');
    grad.addColorStop(0.55, 'rgba(3, 7, 18, 0.22)');
    grad.addColorStop(1, 'rgba(3, 7, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const SecurityVault3D: React.FC<SecurityVault3DProps> = ({
  activeStage,
  isDark,
  rotationPulse,
  onTriggerRotation,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodeSlider, setExplodeSlider] = useState<number>(35);
  const [hudExpanded, setHudExpanded] = useState<boolean>(true);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const stateRef = useRef({
    activeStage,
    isDark,
    explodeTarget: STAGE_CAMERA_TARGETS[activeStage].explode,
    rotationBurst: 0,
    camTargetPos: new THREE.Vector3(...STAGE_CAMERA_TARGETS[activeStage].pos),
    cameraAnimating: false,
  });

  useEffect(() => {
    const cfg = STAGE_CAMERA_TARGETS[activeStage];
    stateRef.current.activeStage = activeStage;
    stateRef.current.explodeTarget = cfg.explode;
    stateRef.current.camTargetPos.set(...cfg.pos);
    stateRef.current.cameraAnimating = true;
    setExplodeSlider(Math.round(cfg.explode * 100));
  }, [activeStage]);

  useEffect(() => {
    stateRef.current.isDark = isDark;
  }, [isDark]);

  useEffect(() => {
    if (rotationPulse > 0) {
      stateRef.current.rotationBurst += Math.PI * 1.4;
    }
  }, [rotationPulse]);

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

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });

      // Detect software WebGL directly from the active context (no extra throwaway context)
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

      const width = Math.max(container.clientWidth, 320);
      const height = Math.max(container.clientHeight, 360);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;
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
      canvasEl.addEventListener('webglcontextlost', handleContextLost, false);

      // Scene, Fog & Procedural RoomEnvironment reflections
      const scene = new THREE.Scene();
      const darkBg = new THREE.Color(0x0a0f1e);
      const lightBg = new THREE.Color(0xeaf0fa);
      scene.background = stateRef.current.isDark ? darkBg.clone() : lightBg.clone();
      scene.fog = new THREE.FogExp2(
        stateRef.current.isDark ? 0x0a0f1e : 0xeaf0fa,
        0.032
      );

      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;
        pmremGenerator.dispose();
      } catch {
        // Scene still illuminates cleanly via 3-point studio rig
      }

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
      camera.position.set(...STAGE_CAMERA_TARGETS[stateRef.current.activeStage].pos);

      controls = new OrbitControls(camera, canvasEl);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.075;
      controls.minPolarAngle = 0.4;
      controls.maxPolarAngle = Math.PI / 2 - 0.08;
      controls.target.set(0, 0.22, 0);
      controls.update();

      const onControlStart = () => {
        stateRef.current.cameraAnimating = false;
      };
      controls.addEventListener('start', onControlStart);

      // High-Contrast 3-Point Studio Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x1e293b, 1.35);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.8);
      keyLight.position.set(5.5, 8.5, 5.5);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 22;
        keyLight.shadow.camera.left = -4.5;
        keyLight.shadow.camera.right = 4.5;
        keyLight.shadow.camera.top = 4.5;
        keyLight.shadow.camera.bottom = -4.5;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 2.4);
      rimLight.position.set(-5.8, 3.6, -4.5);
      scene.add(rimLight);

      const fillPoint = new THREE.PointLight(0x3b82f6, 3.2, 12);
      fillPoint.position.set(0, 0.25, 0);
      scene.add(fillPoint);

      // High-Contrast PBR Material Library
      const titaniumMat = new THREE.MeshPhysicalMaterial({
        color: stateRef.current.isDark ? 0x475569 : 0x3b4d6b,
        metalness: 0.78,
        roughness: 0.24,
        clearcoat: 0.5,
        clearcoatRoughness: 0.22,
        envMapIntensity: 1.45,
      });
      const cobaltAnodizedMat = new THREE.MeshPhysicalMaterial({
        color: 0x0052ff,
        metalness: 0.58,
        roughness: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        emissive: 0x0038b8,
        emissiveIntensity: 0.55,
        envMapIntensity: 1.5,
      });
      const brushedPlatinumMat = new THREE.MeshPhysicalMaterial({
        color: 0xf1f5f9,
        metalness: 0.88,
        roughness: 0.18,
        clearcoat: 0.45,
        envMapIntensity: 1.5,
      });
      const matteSlateMat = new THREE.MeshStandardMaterial({
        color: stateRef.current.isDark ? 0x172033 : 0xd0dbed,
        metalness: 0.25,
        roughness: 0.68,
      });
      const coreEmissiveMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: 0x0052ff,
        emissiveIntensity: 1.8,
        metalness: 0.25,
        roughness: 0.15,
      });
      const opticalGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        metalness: 0.12,
        roughness: 0.08,
        transparent: true,
        opacity: 0.36,
        ior: 1.62,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.65,
        depthWrite: false,
      });
      const crystalEdgeMat = new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.85,
      });
      const shellEdgeMat = new THREE.LineBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.45,
      });
      const emeraldSealMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        metalness: 0.48,
        roughness: 0.22,
        emissive: 0x059669,
        emissiveIntensity: 0.65,
        clearcoat: 0.75,
      });

      materials.push(
        titaniumMat,
        cobaltAnodizedMat,
        brushedPlatinumMat,
        matteSlateMat,
        coreEmissiveMat,
        opticalGlassMat,
        crystalEdgeMat,
        shellEdgeMat,
        emeraldSealMat
      );

      // =========================================================================
      // 1. ARCHITECTURAL STUDIO PLINTH & HOROLOGICAL CALIBRATION DIAL
      // =========================================================================
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const plinthGeo = new THREE.CylinderGeometry(2.3, 2.48, 0.24, 48);
      geometries.push(plinthGeo);
      const plinthMesh = new THREE.Mesh(plinthGeo, matteSlateMat);
      plinthMesh.position.y = -1.35;
      plinthMesh.receiveShadow = !isSoftwareGl;
      rootGroup.add(plinthMesh);

      const plinthRimGeo = new THREE.TorusGeometry(2.32, 0.03, 16, 64);
      geometries.push(plinthRimGeo);
      const plinthRim = new THREE.Mesh(plinthRimGeo, brushedPlatinumMat);
      plinthRim.rotation.x = Math.PI / 2;
      plinthRim.position.y = -1.23;
      rootGroup.add(plinthRim);

      const dialTexDark = createDialTexture(true);
      const dialTexLight = createDialTexture(false);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      dialTexDark.anisotropy = maxAniso;
      dialTexLight.anisotropy = maxAniso;
      textures.push(dialTexDark, dialTexLight);

      const dialGeo = new THREE.PlaneGeometry(4.4, 4.4);
      geometries.push(dialGeo);
      const dialMat = new THREE.MeshBasicMaterial({
        map: stateRef.current.isDark ? dialTexDark : dialTexLight,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      materials.push(dialMat);
      const dialPlane = new THREE.Mesh(dialGeo, dialMat);
      dialPlane.rotation.x = -Math.PI / 2;
      dialPlane.position.y = -1.21;
      rootGroup.add(dialPlane);

      const shadowTex = createContactShadowTexture();
      textures.push(shadowTex);
      const shadowGeo = new THREE.PlaneGeometry(4.0, 4.0);
      geometries.push(shadowGeo);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: stateRef.current.isDark ? 0.5 : 0.26,
        depthWrite: false,
      });
      materials.push(shadowMat);
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.19;
      rootGroup.add(shadowPlane);

      // =========================================================================
      // 2. COMPOSITE 11-PART HARDWARE VAULT ASSEMBLY
      // =========================================================================
      const vaultGroup = new THREE.Group();
      vaultGroup.position.y = 0.22;
      rootGroup.add(vaultGroup);

      const hexShape = createHexShape(1.42);
      const holePath = new THREE.Path();
      holePath.absarc(0, 0, 0.72, 0, Math.PI * 2, true);
      hexShape.holes.push(holePath);

      const hexShellGeo = new THREE.ExtrudeGeometry(hexShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 3,
      });
      hexShellGeo.rotateX(Math.PI / 2);
      hexShellGeo.center();
      const hexEdgesGeo = new THREE.EdgesGeometry(hexShellGeo, 28);
      geometries.push(hexShellGeo, hexEdgesGeo);

      const collarGeo = new THREE.TorusGeometry(0.75, 0.05, 16, 48);
      geometries.push(collarGeo);

      const upperShell = new THREE.Group();
      const upperPlate = new THREE.Mesh(hexShellGeo, titaniumMat);
      upperPlate.castShadow = !isSoftwareGl;
      upperPlate.receiveShadow = !isSoftwareGl;
      upperShell.add(upperPlate, new THREE.LineSegments(hexEdgesGeo, shellEdgeMat));
      const upperCollar = new THREE.Mesh(collarGeo, cobaltAnodizedMat);
      upperCollar.rotation.x = Math.PI / 2;
      upperCollar.position.y = 0.14;
      upperShell.add(upperCollar);
      vaultGroup.add(upperShell);

      const lowerShell = new THREE.Group();
      const lowerPlate = new THREE.Mesh(hexShellGeo, titaniumMat);
      lowerPlate.castShadow = !isSoftwareGl;
      lowerPlate.receiveShadow = !isSoftwareGl;
      lowerShell.add(lowerPlate, new THREE.LineSegments(hexEdgesGeo, shellEdgeMat));
      const lowerCollar = new THREE.Mesh(collarGeo, cobaltAnodizedMat);
      lowerCollar.rotation.x = Math.PI / 2;
      lowerCollar.position.y = -0.14;
      lowerShell.add(lowerCollar);
      vaultGroup.add(lowerShell);

      // 6 Radial Clamping Titanium Pylons
      const pylonGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.92, 16);
      const pylonCapGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 6);
      geometries.push(pylonGeo, pylonCapGeo);

      const pylons: { group: THREE.Group; angle: number }[] = [];
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const g = new THREE.Group();
        const shaft = new THREE.Mesh(pylonGeo, brushedPlatinumMat);
        shaft.castShadow = !isSoftwareGl;
        const topCap = new THREE.Mesh(pylonCapGeo, cobaltAnodizedMat);
        topCap.position.y = 0.48;
        const botCap = new THREE.Mesh(pylonCapGeo, cobaltAnodizedMat);
        botCap.position.y = -0.48;
        g.add(shaft, topCap, botCap);
        g.position.set(Math.cos(angle) * 1.24, 0, Math.sin(angle) * 1.24);
        vaultGroup.add(g);
        pylons.push({ group: g, angle });
      }

      // Dual Counter-Rotating Concentric Cipher Gimbal Rings + 24 Instanced Teeth
      const outerGimbal = new THREE.Group();
      const outerRingGeo = new THREE.TorusGeometry(1.72, 0.056, 18, 72);
      geometries.push(outerRingGeo);
      const outerRingMesh = new THREE.Mesh(outerRingGeo, brushedPlatinumMat);
      outerRingMesh.rotation.x = Math.PI / 2;
      outerGimbal.add(outerRingMesh);

      const toothGeo = new THREE.BoxGeometry(0.065, 0.085, 0.16);
      geometries.push(toothGeo);
      const toothCount = 24;
      const outerTeeth = new THREE.InstancedMesh(toothGeo, cobaltAnodizedMat, toothCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < toothCount; i += 1) {
        const a = (i / toothCount) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 1.83, 0, Math.sin(a) * 1.83);
        dummy.rotation.set(0, -a + Math.PI / 2, 0);
        dummy.scale.set(1, i % 4 === 0 ? 1.45 : 0.88, 1);
        dummy.updateMatrix();
        outerTeeth.setMatrixAt(i, dummy.matrix);
      }
      outerTeeth.instanceMatrix.needsUpdate = true;
      outerTeeth.computeBoundingSphere();
      outerGimbal.add(outerTeeth);
      vaultGroup.add(outerGimbal);

      const innerGimbal = new THREE.Group();
      const innerRingGeo = new THREE.TorusGeometry(1.06, 0.04, 16, 64);
      geometries.push(innerRingGeo);
      const innerRingMesh = new THREE.Mesh(innerRingGeo, cobaltAnodizedMat);
      innerRingMesh.rotation.x = Math.PI / 2;
      innerGimbal.add(innerRingMesh);

      const shardGeo = new THREE.OctahedronGeometry(0.09, 0);
      geometries.push(shardGeo);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const shard = new THREE.Mesh(shardGeo, brushedPlatinumMat);
        shard.position.set(Math.cos(a) * 1.06, 0, Math.sin(a) * 1.06);
        innerGimbal.add(shard);
      }
      vaultGroup.add(innerGimbal);

      // Central Optical Crystal Prism + Luminous Machined Core Heart
      const coreGroup = new THREE.Group();
      const innerHeartGeo = new THREE.IcosahedronGeometry(0.38, 0);
      const outerCrystalGeo = new THREE.OctahedronGeometry(0.66, 0);
      const crystalEdgesGeo = new THREE.EdgesGeometry(outerCrystalGeo);
      geometries.push(innerHeartGeo, outerCrystalGeo, crystalEdgesGeo);

      const innerHeart = new THREE.Mesh(innerHeartGeo, coreEmissiveMat);
      const outerCrystal = new THREE.Mesh(outerCrystalGeo, opticalGlassMat);
      outerCrystal.renderOrder = 5;
      const crystalWire = new THREE.LineSegments(crystalEdgesGeo, crystalEdgeMat);
      crystalWire.renderOrder = 6;
      coreGroup.add(innerHeart, outerCrystal, crystalWire);
      vaultGroup.add(coreGroup);

      // Top Crown Identity Seal & 3 Orbital Verification Nodes
      const crownGroup = new THREE.Group();
      const sealShape = createHexShape(0.58);
      const sealHole = new THREE.Path();
      sealHole.absarc(0, 0, 0.28, 0, Math.PI * 2, true);
      sealShape.holes.push(sealHole);

      const sealGeo = new THREE.ExtrudeGeometry(sealShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      sealGeo.rotateX(Math.PI / 2);
      sealGeo.center();
      geometries.push(sealGeo);

      const sealMesh = new THREE.Mesh(sealGeo, brushedPlatinumMat);
      crownGroup.add(sealMesh);

      const sealBeaconGeo = new THREE.OctahedronGeometry(0.15, 0);
      geometries.push(sealBeaconGeo);
      const sealBeacon = new THREE.Mesh(sealBeaconGeo, emeraldSealMat);
      sealBeacon.position.y = 0.04;
      crownGroup.add(sealBeacon);

      const orbitTrackGeo = new THREE.TorusGeometry(0.95, 0.018, 12, 64);
      geometries.push(orbitTrackGeo);
      const orbitTrack = new THREE.Mesh(orbitTrackGeo, brushedPlatinumMat);
      orbitTrack.rotation.x = Math.PI / 2;
      crownGroup.add(orbitTrack);

      const orbNodeGeo = new THREE.SphereGeometry(0.075, 16, 16);
      geometries.push(orbNodeGeo);
      for (let i = 0; i < 3; i += 1) {
        const a = (i / 3) * Math.PI * 2;
        const orb = new THREE.Mesh(orbNodeGeo, emeraldSealMat);
        orb.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95);
        crownGroup.add(orb);
      }
      crownGroup.position.y = 0.95;
      vaultGroup.add(crownGroup);

      // Reusable color helpers (zero GC in loop)
      const _targetCoreColor = new THREE.Color();
      const _targetBg = new THREE.Color();
      const _escrowColor = new THREE.Color(0x0052ff);
      const _rotationColor = new THREE.Color(0x38bdf8);
      const _reputationColor = new THREE.Color(0x10b981);

      let explodeCurrent = stateRef.current.explodeTarget;
      let rotationAngle = 0;
      let burstVelocity = 0;
      let lastTime = performance.now();
      let lastDarkApplied = stateRef.current.isDark;

      const renderFrame = (dt: number, elapsed: number) => {
        if (!renderer || !controls) return;
        const st = stateRef.current;

        if (lastDarkApplied !== st.isDark) {
          lastDarkApplied = st.isDark;
          dialMat.map = st.isDark ? dialTexDark : dialTexLight;
          dialMat.needsUpdate = true;
          shadowMat.opacity = st.isDark ? 0.5 : 0.26;
          matteSlateMat.color.setHex(st.isDark ? 0x172033 : 0xd0dbed);
          titaniumMat.color.setHex(st.isDark ? 0x475569 : 0x3b4d6b);
        }

        _targetBg.copy(st.isDark ? darkBg : lightBg);
        if (scene.background instanceof THREE.Color) {
          scene.background.lerp(_targetBg, 1 - Math.exp(-6 * dt));
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(_targetBg, 1 - Math.exp(-6 * dt));
        }

        if (st.cameraAnimating) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            st.camTargetPos.x,
            4.5,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            st.camTargetPos.y,
            4.5,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            st.camTargetPos.z,
            4.5,
            dt
          );
          if (camera.position.distanceTo(st.camTargetPos) < 0.03) {
            st.cameraAnimating = false;
          }
        }

        explodeCurrent = THREE.MathUtils.damp(explodeCurrent, st.explodeTarget, 5.2, dt);

        if (st.rotationBurst > 0.001) {
          const consume = st.rotationBurst * (1 - Math.exp(-5.5 * dt));
          burstVelocity += consume * 7.5;
          st.rotationBurst -= consume;
        }
        burstVelocity = THREE.MathUtils.damp(burstVelocity, 0, 3.8, dt);

        const baseSpin = st.activeStage === 'rotation' ? 0.85 : 0.28;
        rotationAngle += (baseSpin + burstVelocity) * dt;

        vaultGroup.position.y = 0.22 + Math.sin(elapsed * 1.45) * 0.05;

        const shellSpread = 0.44 + explodeCurrent * 0.64;
        upperShell.position.y = shellSpread;
        lowerShell.position.y = -shellSpread;
        upperShell.rotation.y = elapsed * 0.09 + explodeCurrent * 0.35;
        lowerShell.rotation.y = -elapsed * 0.09 - explodeCurrent * 0.35;

        const pylonRadius = 1.24 + explodeCurrent * 0.4;
        for (let i = 0; i < pylons.length; i += 1) {
          const p = pylons[i];
          p.group.position.x = Math.cos(p.angle) * pylonRadius;
          p.group.position.z = Math.sin(p.angle) * pylonRadius;
        }

        outerGimbal.rotation.y = rotationAngle * 0.72;
        outerGimbal.rotation.x = Math.sin(elapsed * 0.8) * (0.14 + explodeCurrent * 0.16);
        outerGimbal.rotation.z = Math.cos(elapsed * 0.6) * 0.1;

        innerGimbal.rotation.y = -rotationAngle * 1.35;
        innerGimbal.rotation.z =
          (st.activeStage === 'rotation' ? 0.52 : 0.24) + Math.sin(elapsed * 1.1) * 0.08;

        coreGroup.rotation.y = elapsed * 0.6 + rotationAngle * 0.4;
        coreGroup.rotation.x = elapsed * 0.35;
        coreGroup.scale.setScalar(1 + Math.min(0.18, burstVelocity * 0.035));

        if (st.activeStage === 'escrow') _targetCoreColor.copy(_escrowColor);
        else if (st.activeStage === 'rotation') _targetCoreColor.copy(_rotationColor);
        else _targetCoreColor.copy(_reputationColor);
        coreEmissiveMat.emissive.lerp(_targetCoreColor, 1 - Math.exp(-5 * dt));
        fillPoint.color.lerp(_targetCoreColor, 1 - Math.exp(-5 * dt));

        const crownTargetY =
          st.activeStage === 'reputation'
            ? 0.94 + explodeCurrent * 0.42
            : 1.12 + explodeCurrent * 0.68;
        crownGroup.position.y = THREE.MathUtils.damp(
          crownGroup.position.y,
          crownTargetY,
          4.5,
          dt
        );
        crownGroup.rotation.y = -elapsed * (st.activeStage === 'reputation' ? 0.9 : 0.35);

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

      // Draw initial frame immediately and begin smooth loop
      startLoop();

      // Pause cleanly when offscreen and immediately resume on scroll into view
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

      // Re-render immediately after any resize so canvas buffer is never left blank
      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed || !renderer) return;
        const w = Math.max(Math.floor(entry.contentRect.width), 280);
        const h = Math.max(Math.floor(entry.contentRect.height), 320);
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
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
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

  const handleExplodeChange = (pct: number) => {
    setExplodeSlider(pct);
    stateRef.current.explodeTarget = pct / 100;
  };

  const handleResetView = () => {
    const cfg = STAGE_CAMERA_TARGETS[activeStage];
    stateRef.current.camTargetPos.set(...cfg.pos);
    stateRef.current.explodeTarget = cfg.explode;
    stateRef.current.cameraAnimating = true;
    setExplodeSlider(Math.round(cfg.explode * 100));
  };

  return (
    <div className="relative w-full h-[420px] sm:h-[470px] rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/[0.09] bg-[#EAF0FA] dark:bg-[#0A0F1E] select-none">
      {/* Dedicated Isolated WebGL Canvas Mount */}
      {!webglFailed ? (
        <div
          ref={mountRef}
          aria-label="Interactive Escrow Vault Chamber — drag to orbit"
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
          <div className="w-28 h-28 rounded-2xl border border-[#0052FF]/40 bg-[#0052FF]/10 flex items-center justify-center">
            <Layers className="w-10 h-10 text-[#0052FF] dark:text-[#6095FF]" />
          </div>
          <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {STAGE_CAMERA_TARGETS[activeStage].label}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
            Hardware acceleration is disabled in this browser. All escrow verification layers remain active.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Viewport Label */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
        <div className="px-3 py-1.5 rounded-lg bg-white/92 dark:bg-[#0C111E]/90 border border-slate-200/90 dark:border-white/[0.1] text-xs font-medium text-slate-800 dark:text-slate-200">
          {STAGE_CAMERA_TARGETS[activeStage].label}
        </div>
        <div className="hidden sm:block px-2.5 py-1.5 rounded-lg bg-white/88 dark:bg-[#0C111E]/88 border border-slate-200/80 dark:border-white/[0.08] text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
          Drag to orbit · 360°
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-24px)] max-w-[520px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudExpanded((prev) => !prev)}
          aria-label={hudExpanded ? 'Hide vault controls' : 'Show vault controls'}
          className="mb-1.5 px-2.5 py-0.5 rounded-md bg-white/92 dark:bg-[#0D1220]/92 border border-slate-200/90 dark:border-white/[0.1] text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1 transition-colors"
        >
          {hudExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          <span>{hudExpanded ? 'Hide Controls' : 'Vault Controls'}</span>
        </button>

        {hudExpanded && (
          <div className="w-full px-3.5 py-2.5 rounded-xl bg-white/94 dark:bg-[#0D1220]/94 border border-slate-200/90 dark:border-white/[0.1] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
              <Layers className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Exploded View
                  </span>
                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {explodeSlider}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explodeSlider}
                  aria-label="Exploded vault layer separation"
                  onChange={(e) => handleExplodeChange(Number(e.target.value))}
                  className="vault-slider w-full"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onTriggerRotation}
                className="btn-primary px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Rotate Keys</span>
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset camera angle"
                title="Reset camera angle"
                className="btn-secondary p-1.5 rounded-md"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
