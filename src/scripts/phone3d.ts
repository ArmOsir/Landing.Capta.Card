/**
 * Celular 3D con una pantalla de pago estilo Wallet de iOS (fondo claro)
 * que muestra la Capta Card. La pantalla cambia
 * según el pago: lista para pagar → procesando → pago aprobado.
 *
 * Unidades: el celular mide 0.98 × 2.02, centrado en el origen, con la
 * pantalla hacia +Z (igual que la cara frontal de la tarjeta 3D).
 */
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  type BufferGeometry,
  type Material,
} from "three";
import { roundedRect } from "./card3d";

export const PHONE_W = 0.98;
export const PHONE_H = 2.02;
const PHONE_D = 0.09;
const BEVEL = 0.025;
const SCREEN_W = 0.88;
const SCREEN_H = 1.92;
const PX_W = 440;
const PX_H = 960;
/** Resolución extra de la textura para que el texto se vea nítido. */
const SCALE = 1.4;
const FONT = '-apple-system, "SF Pro Text", "Helvetica Neue", "DM Sans", system-ui, sans-serif';

export type PhoneState = "idle" | "reading" | "done";

/** Plano con esquinas redondeadas y UV de 0 a 1 (para que la textura no se deforme). */
function roundedPlane(w: number, h: number, r: number) {
  const geo = new ShapeGeometry(roundedRect(w, h, r), 16);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Ícono de iPhone dentro de un círculo (el "Acercar al lector" de Wallet). */
function drawReaderIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 37, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(cx - 14, cy - 22, 28, 44, 7);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - 16);
  ctx.lineTo(cx + 4, cy - 16);
  ctx.stroke();
  ctx.restore();
}

/** Barra de estado estilo iOS: hora, señal, wifi y batería. */
function drawStatusBar(ctx: CanvasRenderingContext2D, W: number) {
  const ink = "#000000";
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.font = `600 25px ${FONT}`;
  ctx.fillText("9:41", 94, 42);

  // Señal
  const sx = W - 132;
  [9, 13, 17, 21].forEach((h, i) => {
    ctx.beginPath();
    ctx.roundRect(sx + i * 7, 50 - h, 5, h, 1.5);
    ctx.fill();
  });
  // Wifi
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineCap = "round";
  ctx.lineWidth = 3.2;
  const wx = W - 90;
  const wy = 50;
  [16, 10].forEach((r) => {
    ctx.beginPath();
    ctx.arc(wx, wy, r, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(wx, wy - 3, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Batería
  const bx = W - 68;
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, 31, 40, 19, 6);
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.roundRect(bx + 42, 37, 3, 7, 1.5);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.roundRect(bx + 3, 34, 34, 13, 3.5);
  ctx.fill();
  ctx.restore();
}

/** Pila de tarjetas al fondo de Wallet (asoman sus bordes superiores). */
function drawCardStack(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const colors = ["#f7882f", "#2b2b2e", "#2f55d4", "#3d8b4a"];
  const top = H - 150;
  colors.forEach((c, i) => {
    const inset = 30 - i * 3;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(inset, top + i * 11, W - inset * 2, 200, 18);
    ctx.fill();
  });
  // Tarjeta del frente (clara) con su sombra suave
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.12)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = -2;
  ctx.fillStyle = "#e3f4e8";
  ctx.beginPath();
  ctx.roundRect(18, top + 46, W - 36, 200, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,0.06)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(18, top + 46, W - 36, 200, 18);
  ctx.stroke();
}

/** Pantalla de pago de Wallet (estilo iOS claro) con la Capta Card. */
function drawScreen(ctx: CanvasRenderingContext2D, card: HTMLImageElement, state: PhoneState, p: number) {
  const W = PX_W;
  const H = PX_H;
  const cx = W / 2;
  const blue = "#0a84ff";
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.fillStyle = "#f2f2f7";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "middle";

  drawStatusBar(ctx, W);

  // Tarjeta
  const x0 = 22;
  const cw = W - x0 * 2;
  const ch = cw * ((card.naturalHeight || 969) / (card.naturalWidth || 1536));
  const y0 = 84;
  const r = cw * 0.045;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.roundRect(x0, y0, cw, ch, r);
  ctx.fillStyle = "#123d27";
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, cw, ch, r);
  ctx.clip();
  ctx.drawImage(card, x0, y0, cw, ch);
  ctx.restore();

  // Estado del pago
  const cy = y0 + ch + 88;
  const ty = cy + 66;
  ctx.textAlign = "center";
  ctx.font = `400 25px ${FONT}`;
  if (state === "idle") {
    drawReaderIcon(ctx, cx, cy, blue);
    ctx.fillStyle = "#6e6e73";
    ctx.fillText("Acercar al lector", cx, ty);
  } else if (state === "reading") {
    ctx.strokeStyle = "rgba(10,132,255,0.18)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, 37, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, p));
    ctx.stroke();
    ctx.fillStyle = "#6e6e73";
    ctx.fillText("Procesando…", cx, ty);
  } else {
    ctx.strokeStyle = blue;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy + 1);
    ctx.lineTo(cx - 4, cy + 12);
    ctx.lineTo(cx + 16, cy - 11);
    ctx.stroke();
    ctx.fillStyle = "#1c1c1e";
    ctx.font = `600 25px ${FONT}`;
    ctx.fillText("Listo", cx, ty);
  }

  drawCardStack(ctx, W, H);

  // Barra de inicio
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.roundRect(cx - 68, H - 22, 136, 6, 3);
  ctx.fill();
  ctx.textAlign = "left";
}

export function buildPhone(env: Texture, card: HTMLImageElement) {
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const track = <G extends BufferGeometry>(g: G) => (geometries.push(g), g);
  const trackM = <M extends Material>(m: M) => (materials.push(m), m);

  // Cuerpo: marco de metal grafito con cantos redondeados
  const bodyGeo = track(
    new ExtrudeGeometry(roundedRect(PHONE_W, PHONE_H, 0.17), {
      depth: PHONE_D,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 6,
      curveSegments: 28,
    }),
  );
  bodyGeo.translate(0, 0, -PHONE_D / 2);
  const frame = trackM(
    new MeshPhysicalMaterial({
      color: 0x3a3b3e,
      envMap: env,
      envMapIntensity: 1.1,
      metalness: 0.88,
      roughness: 0.3,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    }),
  );
  group.add(new Mesh(bodyGeo, frame));

  const faceZ = PHONE_D / 2 + BEVEL;

  // Cristal negro del frente y pantalla
  const glass = new Mesh(
    track(roundedPlane(PHONE_W - 0.02, PHONE_H - 0.02, 0.16)),
    trackM(new MeshPhysicalMaterial({ color: 0x050806, roughness: 0.08, clearcoat: 1, envMap: env, envMapIntensity: 0.8 })),
  );
  glass.position.z = faceZ + 0.001;
  group.add(glass);

  const canvas = document.createElement("canvas");
  canvas.width = PX_W * SCALE;
  canvas.height = PX_H * SCALE;
  const ctx = canvas.getContext("2d")!;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  // La pantalla sigue la curva del cuerpo (radio interior)
  const screen = new Mesh(
    track(roundedPlane(SCREEN_W, SCREEN_H, 0.12)),
    trackM(new MeshBasicMaterial({ map: tex, toneMapped: false })),
  );
  screen.position.z = faceZ + 0.003;
  group.add(screen);

  // Isla de la cámara frontal
  const island = new Mesh(track(roundedPlane(0.24, 0.07, 0.035)), trackM(new MeshBasicMaterial({ color: 0x000000 })));
  island.position.set(0, SCREEN_H / 2 - 0.08, faceZ + 0.005);
  group.add(island);

  // Botones laterales
  const btnMat = frame;
  const sideBtn = new Mesh(track(new BoxGeometry(0.02, 0.26, 0.05)), btnMat);
  sideBtn.position.set(PHONE_W / 2 + BEVEL, 0.45, 0);
  group.add(sideBtn);
  const volUp = new Mesh(track(new BoxGeometry(0.02, 0.16, 0.05)), btnMat);
  volUp.position.set(-PHONE_W / 2 - BEVEL, 0.55, 0);
  group.add(volUp);
  const volDown = volUp.clone();
  volDown.position.y = 0.33;
  group.add(volDown);

  // Reverso estilo iPhone Pro: vidrio mate, módulo cuadrado de cámaras con
  // tres lentes, flash, LiDAR y micrófono (visible cuando el celular gira al entrar)
  const back = -faceZ - 0.001;
  const backGlass = new Mesh(
    track(roundedPlane(PHONE_W - 0.02, PHONE_H - 0.02, 0.16)),
    trackM(new MeshPhysicalMaterial({ color: 0x2c2d30, roughness: 0.62, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.6, envMap: env, envMapIntensity: 0.7 })),
  );
  backGlass.rotation.y = Math.PI;
  backGlass.position.z = back;
  group.add(backGlass);

  const MOD = 0.47;
  const modX = PHONE_W / 2 - 0.045 - MOD / 2;
  const modY = PHONE_H / 2 - 0.045 - MOD / 2;
  const MOD_D = 0.016;
  const moduleMesh = new Mesh(
    track(
      new ExtrudeGeometry(roundedRect(MOD, MOD, 0.115), {
        depth: MOD_D,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 4,
        curveSegments: 20,
      }),
    ),
    trackM(new MeshPhysicalMaterial({ color: 0x26272a, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: 1 })),
  );
  moduleMesh.rotation.y = Math.PI;
  moduleMesh.position.set(modX, modY, back);
  group.add(moduleMesh);

  // Las piezas del módulo se colocan desde su cara (x se invierte al verlo por detrás)
  const modFace = back - MOD_D - 0.006;
  const at = (mesh: Mesh, dx: number, dy: number, h: number) => {
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(modX - dx, modY + dy, modFace - h / 2);
    group.add(mesh);
  };
  const ringGeo = track(new CylinderGeometry(0.094, 0.1, 0.034, 56));
  const ringMat = trackM(new MeshPhysicalMaterial({ color: 0x1e1f22, metalness: 0.85, roughness: 0.28, envMap: env, envMapIntensity: 0.9 }));
  const lensGeo = track(new CylinderGeometry(0.077, 0.077, 0.038, 56));
  const lensMat = trackM(new MeshPhysicalMaterial({ color: 0x030305, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, envMap: env, envMapIntensity: 0.9 }));
  const innerGeo = track(new CylinderGeometry(0.036, 0.036, 0.04, 40));
  const innerMat = trackM(new MeshPhysicalMaterial({ color: 0x0a0d18, roughness: 0.05, clearcoat: 1, envMap: env, envMapIntensity: 1.1 }));
  const L = 0.112;
  [
    [-L, L],
    [-L, -L],
    [L, 0],
  ].forEach(([dx, dy]) => {
    at(new Mesh(ringGeo, ringMat), dx, dy, 0.034);
    at(new Mesh(lensGeo, lensMat), dx, dy, 0.038);
    at(new Mesh(innerGeo, innerMat), dx, dy, 0.04);
  });
  // Flash, LiDAR y micrófono
  at(new Mesh(track(new CylinderGeometry(0.032, 0.032, 0.008, 32)), trackM(new MeshPhysicalMaterial({ color: 0xf3efe2, roughness: 0.3, emissive: 0x3a382f }))), L, 0.155, 0.008);
  at(new Mesh(track(new CylinderGeometry(0.03, 0.03, 0.008, 32)), trackM(new MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: 0.05, clearcoat: 1, envMap: env }))), L, -0.155, 0.008);
  at(new Mesh(track(new CylinderGeometry(0.008, 0.008, 0.004, 16)), trackM(new MeshBasicMaterial({ color: 0x050505 }))), 0.03, -0.07, 0.004);

  // Estado de la pantalla (solo se redibuja al cambiar)
  let lastKey = "";
  const setState = (state: PhoneState, p = 0) => {
    const key = state === "reading" ? `r${Math.round(p * 20)}` : state;
    if (key === lastKey) return;
    lastKey = key;
    drawScreen(ctx, card, state, p);
    tex.needsUpdate = true;
  };
  setState("idle");

  return {
    group,
    setState,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      tex.dispose();
    },
  };
}

export type Phone3D = ReturnType<typeof buildPhone>;
