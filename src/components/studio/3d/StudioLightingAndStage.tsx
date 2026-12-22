import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { getContactShadowTexture } from "../../../three/flowerTextures";
import { STUDIO_MOODS } from "../../../data/catalog";
import { StudioMoodId } from "../../../types/bloomtn";

export interface LiveCardData {
  occasion?: string;
  recipient?: string;
  sender?: string;
  message?: string;
}

interface StudioLightingAndStageProps {
  isSoftwareGl: boolean;
  showCard: boolean;
  cardData?: LiveCardData;
  moodId?: StudioMoodId;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function createGreetingCardTexture(cardData?: LiveCardData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Textured warm ivory cotton cardstock
    ctx.fillStyle = "#FDFBF7";
    ctx.fillRect(0, 0, 512, 360);

    // Subtle double hairline border
    ctx.strokeStyle = "rgba(113, 61, 76, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 324);
    ctx.strokeStyle = "rgba(113, 61, 76, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(26, 26, 460, 308);

    const occasion = (cardData?.occasion || "With Warmth").toUpperCase().slice(0, 28);
    ctx.fillStyle = "#697B68";
    ctx.font = "600 17px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(occasion, 256, 74);

    if (cardData?.recipient?.trim()) {
      ctx.fillStyle = "#713D4C";
      ctx.font = "italic 24px Georgia, serif";
      ctx.fillText(`For ${cardData.recipient.trim().slice(0, 26)}`, 256, 118);
    }

    const msg = (
      cardData?.message?.trim() || "Every bloom chosen especially for you."
    ).slice(0, 150);
    ctx.fillStyle = "#292725";
    ctx.font = "500 22px Georgia, serif";
    const lines = wrapTextLines(ctx, `“${msg}”`, 400, 4);
    const startY = cardData?.recipient?.trim() ? 168 : 150;
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 256, startY + idx * 32);
    });

    if (cardData?.sender?.trim()) {
      ctx.fillStyle = "#6E6560";
      ctx.font = "500 17px sans-serif";
      ctx.fillText(`— ${cardData.sender.trim().slice(0, 26)}`, 256, 304);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const StudioLightingAndStage: React.FC<StudioLightingAndStageProps> = ({
  isSoftwareGl,
  showCard,
  cardData,
  moodId = "ivory",
}) => {
  const { gl, scene } = useThree();
  const mood = useMemo(
    () => STUDIO_MOODS.find((m) => m.id === moodId) ?? STUDIO_MOODS[0],
    [moodId]
  );

  // Procedural studio IBL via RoomEnvironment (zero external .hdr network dependencies)
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  const contactShadowTex = useMemo(() => getContactShadowTexture(), []);

  const cardTex = useMemo(() => {
    if (!showCard) return null;
    return createGreetingCardTexture(cardData);
    // Rebuild card canvas texture whenever text changes
  }, [
    showCard,
    cardData?.occasion,
    cardData?.recipient,
    cardData?.sender,
    cardData?.message,
  ]);

  useEffect(() => {
    return () => {
      cardTex?.dispose();
    };
  }, [cardTex]);

  return (
    <>
      <color attach="background" args={[mood.bgHex]} />
      <fog attach="fog" args={[mood.bgHex, 12, 26]} />

      {/* Balanced 3-Point Studio Lighting Rig + Warm/Cool Hemisphere Fill */}
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, 0.98]} />

      <directionalLight
        position={[4.2, 6.8, 5.4]}
        color={mood.keyHex}
        intensity={mood.keyIntensity}
        castShadow={!isSoftwareGl}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3.4}
        shadow-camera-right={3.4}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-1.2}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Soft front-left fill light */}
      <directionalLight
        position={[-4.4, 3.2, 3.0]}
        color={mood.fillHex}
        intensity={0.76}
      />

      {/* Rim/backlight illuminating satin bow edges, petal silhouettes & rear wrapping folds */}
      <directionalLight
        position={[0.4, 4.8, -5.4]}
        color="#ffffff"
        intensity={0.86}
      />

      {/* Travertine Display Plinth (top sits flush at y = 0.0) */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.52, 0.24, 56]} />
        <meshStandardMaterial
          color={mood.plinthHex}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>

      {/* Soft Radial Contact Shadow directly beneath exposed stems */}
      <mesh
        position={[0, 0.006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[2.5, 2.5]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Upright Wax-Sealed Keepsake Greeting Card displaying live personal message */}
      {showCard && cardTex && (
        <group position={[0.78, 0.24, 0.56]} rotation={[-0.18, -0.44, 0]}>
          {/* Back cardstock body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.64, 0.45, 0.014]} />
            <meshStandardMaterial color="#F5EFE6" roughness={0.86} />
          </mesh>
          {/* Front printed message face */}
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[0.63, 0.44]} />
            <meshStandardMaterial map={cardTex} roughness={0.82} />
          </mesh>
          {/* Deep Rose Wax Seal accent */}
          <mesh position={[0, -0.17, 0.013]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.04, 0.012, 18]} />
            <meshStandardMaterial color="#713D4C" roughness={0.34} metalness={0.06} />
          </mesh>
        </group>
      )}
    </>
  );
};
