import React, { useEffect, useRef } from "react";
import { ThemeMode } from "../types/bloomtn";

interface BotanicalContourCanvasProps {
  theme: ThemeMode;
  className?: string;
}

const VERTEX_SHADER_SRC = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_dark;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  vec2 uv = (v_uv - 0.5) * aspect;
  vec2 ptr = (u_pointer - 0.5) * aspect;

  float dist = length(uv - ptr);
  float warp = fbm(uv * 2.1 + vec2(u_time * 0.045, -u_time * 0.032));
  float field = fbm(uv * 1.65 + vec2(warp * 0.85, -warp * 0.6) + (uv - ptr) * exp(-dist * 2.2) * 0.35);

  float contourFreq = 18.0;
  float c = abs(fract(field * contourFreq) - 0.5);
  float contourLine = 1.0 - smoothstep(0.012, 0.052, c);

  // Light Mode: Warm Ivory (#F7F3EB) + Blush Rose (#F5E8E8) + subtle Rose/Sage lines
  vec3 lightBase = vec3(0.969, 0.953, 0.922);
  vec3 lightGlow = vec3(0.961, 0.910, 0.910);
  vec3 lightLine = vec3(0.443, 0.239, 0.298);
  vec3 lightSage = vec3(0.412, 0.482, 0.408);

  // Dark Mode: Botanical Charcoal (#1B1918) + Deep Rose ambient
  vec3 darkBase = vec3(0.106, 0.098, 0.094);
  vec3 darkGlow = vec3(0.240, 0.140, 0.170);
  vec3 darkLine = vec3(0.840, 0.640, 0.700);
  vec3 darkSage = vec3(0.480, 0.580, 0.470);

  vec3 base = mix(lightBase, darkBase, u_dark);
  vec3 glowCol = mix(lightGlow, darkGlow, u_dark);
  vec3 lineCol = mix(lightLine, darkLine, u_dark);
  vec3 sageCol = mix(lightSage, darkSage, u_dark);

  float radial = smoothstep(0.95, 0.05, length(uv - ptr * 0.55));
  float ambientSage = smoothstep(1.2, 0.0, length(uv - vec2(-0.55, 0.35)));

  vec3 col = mix(base, glowCol, radial * 0.82);
  col = mix(col, mix(sageCol, base, u_dark > 0.5 ? 0.78 : 0.88), ambientSage * 0.55);

  float lineStrength = mix(0.085, 0.11, u_dark);
  col = mix(col, lineCol, contourLine * lineStrength * (0.5 + 0.5 * radial));

  fragColor = vec4(col, 1.0);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const BotanicalContourCanvas: React.FC<BotanicalContourCanvasProps> = ({
  theme,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<number>(theme === "dark" ? 1 : 0);

  useEffect(() => {
    themeRef.current = theme === "dark" ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posLoc = gl.getAttribLocation(program, "a_position");
    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const ptrLoc = gl.getUniformLocation(program, "u_pointer");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const darkLoc = gl.getUniformLocation(program, "u_dark");

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let targetX = 0.62;
    let targetY = 0.45;
    let curX = 0.62;
    let curY = 0.45;
    let darkMix = themeRef.current;
    let rafId = 0;
    const start = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1);
      targetY = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const renderFrame = (now: number) => {
      const elapsed = prefersReduced ? 0.4 : (now - start) * 0.001;
      curX += (targetX - curX) * 0.05;
      curY += (targetY - curY) * 0.05;
      darkMix += (themeRef.current - darkMix) * 0.08;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(ptrLoc, curX, curY);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform1f(darkLoc, darkMix);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};
