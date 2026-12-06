"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface Perfume3DStageProps {
  name: string;
  modelUrl?: string;
  imageUrl?: string;
  liquidHex?: string;
  bottleShape?: "tall" | "short" | "rounded" | "obelisk";
  capStyle?: "gold" | "silver" | "black";
  heightClass?: string;
  interactive?: boolean;
  compact?: boolean;
}

function createHauntedMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Spectral ivory-gold mist droplet that glows crisply against the haunted dark background
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 248, 232, 0.98)");
    grad.addColorStop(0.32, "rgba(217, 175, 92, 0.85)");
    grad.addColorStop(0.7, "rgba(191, 161, 94, 0.28)");
    grad.addColorStop(1, "rgba(191, 161, 94, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function Perfume3DStage({
  name,
  modelUrl = "/models/SCENT-OF-DEATH-bottle-3D.glb",
  imageUrl = "",
  liquidHex = "#D99E40",
  bottleShape = "tall",
  capStyle = "black",
  heightClass = "h-[360px] sm:h-[420px]",
  interactive = true,
  compact = false,
}: Perfume3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sprayTriggerRef = useRef<() => void>(() => {});
  const [sprayedOnce, setSprayedOnce] = useState(false);
  const [isSpraying, setIsSpraying] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    setModelLoaded(false);

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, width / height, 0.1, 100);
    camera.position.set(0, 0.28, 5.65);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Haunted Studio Lighting: preserves original golden liquid while rim-lighting glass & black cap
    const hemiLight = new THREE.HemisphereLight(0xf2e8d6, 0x2a241c, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.45);
    keyLight.position.set(3.5, 5.2, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8d2c5, 0.65);
    fillLight.position.set(-4.2, 2.2, 3.5);
    scene.add(fillLight);

    // Moonlit rim light behind bottle so black cap bevels & clear glass edges pop on dark haunted bg
    const rimLight = new THREE.DirectionalLight(0xf2e8d6, 1.55);
    rimLight.position.set(-1.5, 4.2, -4.5);
    scene.add(rimLight);

    const bottleGroup = new THREE.Group();
    scene.add(bottleGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xbfa15e,
      roughness: 0.28,
      metalness: 0.85,
    });

    const modelAnchor = new THREE.Group();
    bottleGroup.add(modelAnchor);

    // Brushed-silver atomizer nozzle revealed when cap removes
    const atomizerGroup = new THREE.Group();
    atomizerGroup.visible = false;
    const nozzleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.165, 0.24, 28),
      new THREE.MeshStandardMaterial({ color: 0xdce0e5, roughness: 0.2, metalness: 0.88 })
    );
    const nozzleOrifice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.35 })
    );
    nozzleOrifice.rotation.z = Math.PI / 2;
    nozzleOrifice.position.set(0.155, 0.03, 0);
    atomizerGroup.add(nozzleBody);
    atomizerGroup.add(nozzleOrifice);
    bottleGroup.add(atomizerGroup);

    // Spectral golden-ivory mist cone mesh
    const sprayConeMat = new THREE.MeshBasicMaterial({
      color: 0xf2e8d6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sprayConeGeo = new THREE.ConeGeometry(0.56, 1.55, 28, 1, true);
    sprayConeGeo.translate(0, -0.775, 0);
    sprayConeGeo.rotateZ(Math.PI / 2);
    const sprayConeMesh = new THREE.Mesh(sprayConeGeo, sprayConeMat);
    sprayConeMesh.renderOrder = 9;
    sprayConeMesh.visible = false;
    bottleGroup.add(sprayConeMesh);

    interface CapPart {
      obj: THREE.Object3D;
      origPos: THREE.Vector3;
      origRot: THREE.Euler;
      mats: { mat: THREE.Material; origOpacity: number; origTransparent: boolean }[];
    }
    let capParts: CapPart[] = [];
    let atomizerBaseY = 1.02;
    let nozzleTipPos = new THREE.Vector3(0.17, 1.05, 0);

    const registerCapObject = (obj: THREE.Object3D) => {
      const mats: CapPart["mats"] = [];
      obj.traverse((n) => {
        if ((n as THREE.Mesh).isMesh) {
          const mList = Array.isArray((n as THREE.Mesh).material)
            ? ((n as THREE.Mesh).material as THREE.Material[])
            : [(n as THREE.Mesh).material as THREE.Material];
          mList.forEach((m) => {
            if (m && !mats.some((x) => x.mat === m)) {
              mats.push({
                mat: m,
                origOpacity: m.opacity,
                origTransparent: m.transparent,
              });
            }
          });
        }
      });
      capParts.push({
        obj,
        origPos: obj.position.clone(),
        origRot: obj.rotation.clone(),
        mats,
      });
    };

    const buildProceduralFallback = () => {
      capParts = [];
      const dims =
        bottleShape === "short"
          ? { w: 1.95, h: 1.85, d: 0.95 }
          : bottleShape === "rounded"
            ? { w: 1.7, h: 2.15, d: 1.1 }
            : bottleShape === "obelisk"
              ? { w: 1.5, h: 2.55, d: 0.9 }
              : { w: 1.45, h: 2.35, d: 0.92 };

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xf5f7fa,
        transparent: true,
        opacity: 0.24,
        roughness: 0.08,
        depthWrite: false,
      });

      const outerGeo =
        bottleShape === "rounded"
          ? new THREE.CylinderGeometry(dims.w * 0.52, dims.w * 0.48, dims.h, 36)
          : new THREE.BoxGeometry(dims.w, dims.h, dims.d);
      const outerMesh = new THREE.Mesh(outerGeo, glassMat);
      outerMesh.position.y = -0.15;
      outerMesh.renderOrder = 2;
      modelAnchor.add(outerMesh);

      const liquidColor = new THREE.Color(liquidHex);
      const liquidMat = new THREE.MeshStandardMaterial({
        color: liquidColor,
        roughness: 0.28,
        transparent: true,
        opacity: 0.96,
      });
      const innerGeo =
        bottleShape === "rounded"
          ? new THREE.CylinderGeometry(dims.w * 0.44, dims.w * 0.4, dims.h * 0.76, 32)
          : new THREE.BoxGeometry(dims.w * 0.84, dims.h * 0.76, dims.d * 0.78);
      const innerMesh = new THREE.Mesh(innerGeo, liquidMat);
      innerMesh.position.y = -0.15 - dims.h * 0.08;
      innerMesh.renderOrder = 1;
      modelAnchor.add(innerMesh);

      const collarMat =
        capStyle === "black"
          ? new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.3, metalness: 0.15 })
          : capStyle === "silver"
            ? new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.24, metalness: 0.85 })
            : goldMat;
      const capMesh = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.64, 0.64), collarMat);
      capMesh.position.y = dims.h * 0.5 + 0.35;
      modelAnchor.add(capMesh);
      registerCapObject(capMesh);

      // Front label plaque textured with uploaded bottle photo if provided
      if (imageUrl) {
        const texLoader = new THREE.TextureLoader();
        const labelTex = texLoader.load(imageUrl);
        labelTex.colorSpace = THREE.SRGBColorSpace;
        const labelMat = new THREE.MeshStandardMaterial({
          map: labelTex,
          roughness: 0.4,
        });
        const labelGeo = new THREE.PlaneGeometry(dims.w * 0.66, dims.h * 0.44);
        const labelMesh = new THREE.Mesh(labelGeo, labelMat);
        labelMesh.position.set(0, -0.1, dims.d * 0.5 + 0.015);
        labelMesh.renderOrder = 3;
        modelAnchor.add(labelMesh);
      }

      atomizerBaseY = dims.h * 0.5 + 0.08;
      atomizerGroup.position.set(0, atomizerBaseY, 0);
      nozzleTipPos.set(0.17, atomizerBaseY + 0.03, 0);
      sprayConeMesh.position.copy(nozzleTipPos);
    };

    if (modelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          capParts = [];

          root.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (!m) return;
                const matName = (m.name || "").toLowerCase();
                const nodeName = (mesh.name || "").toLowerCase();

                if (matName.includes("liquid") || nodeName.includes("liquid")) {
                  mesh.renderOrder = 1;
                  m.depthWrite = true;
                  // Keep golden liquid rich against dark haunted background
                  m.opacity = Math.max(m.opacity, 0.96);
                } else if (
                  matName.includes("glass") ||
                  nodeName.includes("glass") ||
                  nodeName.includes("shoulder")
                ) {
                  mesh.renderOrder = 2;
                  m.depthWrite = false;
                } else {
                  mesh.renderOrder = 3;
                }
              });
            }
          });

          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const targetHeight = 2.85;
          const scale = targetHeight / maxDim;

          root.scale.setScalar(scale);
          root.position.set(-center.x * scale, -center.y * scale - 0.1, -center.z * scale);

          modelAnchor.clear();
          modelAnchor.add(root);

          root.updateMatrixWorld(true);
          let neckBox: THREE.Box3 | null = null;
          root.traverse((obj) => {
            const low = (obj.name || "").toLowerCase();
            if (low.includes("cap") && (obj as THREE.Mesh).isMesh) {
              registerCapObject(obj);
            }
            if (low.includes("neck") && (obj as THREE.Mesh).isMesh) {
              neckBox = new THREE.Box3().setFromObject(obj);
            }
          });

          if (neckBox) {
            const nb = neckBox as THREE.Box3;
            const neckCenter = new THREE.Vector3();
            nb.getCenter(neckCenter);
            atomizerBaseY = nb.max.y + 0.08;
            atomizerGroup.position.set(neckCenter.x, atomizerBaseY, neckCenter.z);
            nozzleTipPos.set(neckCenter.x + 0.17, atomizerBaseY + 0.03, neckCenter.z);
          } else {
            atomizerBaseY = 0.92;
            atomizerGroup.position.set(0, atomizerBaseY, 0);
            nozzleTipPos.set(0.17, atomizerBaseY + 0.03, 0);
          }
          sprayConeMesh.position.copy(nozzleTipPos);
          setModelLoaded(true);
        },
        undefined,
        () => {
          if (!disposed) {
            modelAnchor.clear();
            buildProceduralFallback();
          }
        }
      );
    } else {
      buildProceduralFallback();
    }

    // 280 Spectral Mist Micro-Droplets fanning out horizontally (+X) from orifice
    const particleCount = 280;
    const positions = new Float32Array(particleCount * 3);
    const velocities: { vx: number; vy: number; vz: number; delay: number }[] = [];
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 1.0;
      positions[i * 3 + 2] = 0;

      const coneSpreadY = (Math.random() - 0.42) * 0.55;
      const coneSpreadZ = (Math.random() - 0.5) * 0.55;
      const speed = 0.036 + Math.random() * 0.055;
      velocities.push({
        vx: speed * 1.45,
        vy: coneSpreadY * speed,
        vz: coneSpreadZ * speed,
        delay: Math.random() * 0.35,
      });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mistTex = createHauntedMistTexture();
    const pMat = new THREE.PointsMaterial({
      map: mistTex,
      size: 0.19,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    particles.renderOrder = 10;
    bottleGroup.add(particles);

    let sprayTimer = -1;
    const SPRAY_TOTAL_DURATION = 3.2;

    sprayTriggerRef.current = () => {
      sprayTimer = 0;
      setSprayedOnce(true);
      setIsSpraying(true);
      const attr = pGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        attr.setXYZ(i, nozzleTipPos.x, nozzleTipPos.y, nozzleTipPos.z);
      }
      attr.needsUpdate = true;
    };

    // Drag-to-orbit interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.32;
    let targetRotX = 0.07;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !interactive) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.012;
      targetRotX = Math.max(-0.45, Math.min(0.45, targetRotX + dy * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const applyCapProgress = (openAmount: number) => {
      const eased = 1 - Math.pow(1 - openAmount, 3);
      capParts.forEach((part) => {
        const parentScale = part.obj.parent?.scale.y || 1;
        const liftY = (0.95 / parentScale) * eased;
        const shiftX = (-1.15 / parentScale) * eased;

        part.obj.position.set(
          part.origPos.x + shiftX,
          part.origPos.y + liftY,
          part.origPos.z
        );
        part.obj.rotation.set(
          part.origRot.x,
          part.origRot.y,
          part.origRot.z + 0.35 * eased
        );

        const fade = Math.max(0, 1 - eased * 1.4);
        part.obj.visible = fade > 0.02;
        part.mats.forEach((entry) => {
          entry.mat.transparent = eased > 0.01 ? true : entry.origTransparent;
          entry.mat.opacity = eased > 0.01 ? entry.origOpacity * fade : entry.origOpacity;
        });
      });

      atomizerGroup.visible = openAmount > 0.12;
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      if (!isDragging && sprayTimer < 0) {
        targetRotY += 0.004;
      }
      bottleGroup.rotation.y += (targetRotY - bottleGroup.rotation.y) * 0.08;
      bottleGroup.rotation.x += (targetRotX - bottleGroup.rotation.x) * 0.08;
      bottleGroup.position.y = Math.sin(elapsed * 1.3) * 0.04;

      if (sprayTimer >= 0) {
        sprayTimer += dt;

        let capOpen = 1;
        if (sprayTimer < 0.45) {
          capOpen = sprayTimer / 0.45;
        } else if (sprayTimer > 2.5) {
          capOpen = Math.max(0, 1 - (sprayTimer - 2.5) / 0.65);
        }
        applyCapProgress(capOpen);

        let pressOffset = 0;
        if (sprayTimer >= 0.48 && sprayTimer < 0.98) {
          const p = (sprayTimer - 0.48) / 0.5;
          pressOffset = -0.055 * Math.sin(p * Math.PI);
        }
        atomizerGroup.position.y = atomizerBaseY + pressOffset;

        if (sprayTimer >= 0.5 && sprayTimer <= 2.35) {
          const sprayAge = sprayTimer - 0.5;
          const fadeIn = Math.min(1, sprayAge / 0.14);
          const fadeOut = sprayAge > 0.95 ? Math.max(0, 1 - (sprayAge - 0.95) / 0.85) : 1;

          sprayConeMesh.visible = true;
          sprayConeMesh.position.set(
            nozzleTipPos.x,
            atomizerBaseY + 0.03 + pressOffset,
            nozzleTipPos.z
          );
          const coneScale = Math.min(1, sprayAge / 0.25);
          sprayConeMesh.scale.set(coneScale, coneScale, coneScale);
          sprayConeMat.opacity = 0.2 * fadeIn * fadeOut;

          pMat.opacity = 0.92 * fadeIn * fadeOut;
          const attr = pGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < particleCount; i++) {
            const v = velocities[i];
            if (sprayAge >= v.delay) {
              const drag = Math.max(0.2, 1 - sprayAge * 0.42);
              attr.setXYZ(
                i,
                attr.getX(i) + v.vx * drag,
                attr.getY(i) + v.vy * drag + 0.002,
                attr.getZ(i) + v.vz * drag
              );
            }
          }
          attr.needsUpdate = true;
        } else {
          sprayConeMesh.visible = false;
          sprayConeMat.opacity = 0;
          pMat.opacity = 0;
        }

        if (sprayTimer >= SPRAY_TOTAL_DURATION) {
          sprayTimer = -1;
          applyCapProgress(0);
          sprayConeMesh.visible = false;
          pMat.opacity = 0;
          setIsSpraying(false);
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      mistTex.dispose();
      renderer.dispose();
    };
  }, [modelUrl, imageUrl, liquidHex, bottleShape, capStyle, interactive]);

  return (
    <div className="relative overflow-hidden border border-[#BFA15E]/50 bg-[#070708]">
      {/* Haunted Nocturnal Vignette & Moonlit Rim Aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(191, 161, 94, 0.24) 0%, rgba(242, 232, 214, 0.08) 32%, rgba(15, 15, 15, 0.92) 72%, #050506 100%)",
        }}
      />
      {/* Drifting Spectral Ghost Fog Layers */}
      <div
        className="tgp-haunted-fog pointer-events-none absolute -inset-x-10 bottom-10 h-44 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(242, 232, 214, 0.16) 0%, rgba(191, 161, 94, 0.08) 45%, transparent 75%)",
        }}
      />
      <div
        className="tgp-haunted-fog pointer-events-none absolute -inset-x-8 top-6 h-36 rounded-full blur-2xl"
        style={{
          animationDelay: "-4.5s",
          background:
            "radial-gradient(ellipse at center, rgba(191, 161, 94, 0.14) 0%, transparent 70%)",
        }}
      />

      <div
        ref={containerRef}
        className={`relative z-10 w-full ${interactive ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} ${heightClass}`}
        aria-label={`Interactive 3D flacon for ${name}`}
      />
      {!compact && (
        <div className="relative z-10 flex items-center justify-between border-t border-[#BFA15E]/35 bg-[#0F0F0F]/95 px-4 py-2.5 text-xs text-[#F2E8D6]">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#BFA15E]">
            {isSpraying
              ? "Cap Removed • Atomizer Spraying..."
              : modelLoaded
                ? "360° Original 3D GLB Model"
                : "360° Interactive WebGL Flacon"}
          </span>
          {interactive && (
            <button
              type="button"
              onClick={() => sprayTriggerRef.current()}
              className="border border-[#BFA15E] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#BFA15E] transition hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
            >
              {isSpraying ? "Spraying..." : sprayedOnce ? "Mist Again" : "Test Mist"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
