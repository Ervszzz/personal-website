import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Hop, Service } from "./incidents";

// The hero's 3D homelab: a Mac Mini with its containers stacked on top, and the
// path from it to the internet (router, dish, satellite). Plain Three.js, loaded
// on demand by HomelabHero. All colors come from the CSS theme tokens.

export type LabelId = "mini" | "grafana" | "router" | "dish" | "internet" | "telegram";

export interface SceneState {
  down: Hop[];
  active: Service | null;
  messages: string[];
}

interface Options {
  canvas: HTMLCanvasElement;
  labels: Partial<Record<LabelId, HTMLElement | null>>;
  reducedMotion: boolean;
  onLost: () => void;
}

export interface HomelabScene {
  setState: (state: SceneState) => void;
  dispose: () => void;
  snapshot: () => { image: string; labels: Record<string, [number, number]> };
}

const SERVICES: [Service, string][] = [
  ["logger", "Outage Logger"],
  ["prometheus", "Prometheus"],
  ["loki", "Loki"],
  ["alertmanager", "Alertmanager"],
  ["grafana", "Grafana"],
];

const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const PACKETS = 11;
const BLOCKED_AT = 0.86; // how far down from the satellite traffic gets in an outage
const MAX_YAW = 0.28;

const token = (name: string) => {
  const [r, g, b] = getComputedStyle(document.documentElement).getPropertyValue(`--c-${name}`).trim().split(/\s+/).map(Number);
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
};

const readPalette = () => {
  const bg = token("bg");
  const surface = token("surface");
  const ink = token("ink");
  const line = token("line");
  const dark = document.documentElement.classList.contains("dark");
  return {
    dark,
    bg,
    surface,
    ink,
    line,
    muted: token("muted"),
    accent: token("accent"),
    accentInk: token("accent-ink"),
    ok: token("ok"),
    warn: token("warn"),
    down: token("down"),
    desk: dark ? surface.clone() : surface.clone().lerp(line, 0.75),
    shell: dark ? line.clone().lerp(ink, 0.05) : surface.clone().lerp(line, 0.42),
    metal: dark ? line.clone().lerp(ink, 0.2) : line.clone().lerp(ink, 0.1),
    screen: dark ? bg.clone() : ink.clone(),
  };
};
type Palette = ReturnType<typeof readPalette>;

const css = (c: Color) => `#${c.getHexString(SRGBColorSpace)}`;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx: canvas.getContext("2d")!, texture, w, h };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > max && current) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  return [...lines, current];
}

export async function createHomelabScene({ canvas, labels, reducedMotion, onLost }: Options): Promise<HomelabScene> {
  // Text is drawn onto textures, so the web font has to be ready first
  await Promise.all([document.fonts.load(`600 40px ${FONT}`), document.fonts.load(`500 40px ${FONT}`)]).catch(() => undefined);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(24, 1, 1, 60);
  const target = new Vector3(0.4, 1.72, 0);
  const cameraRest = new Vector3(10.4, 8.6, 15.4);

  const hemi = new HemisphereLight(0xffffff, 0xffffff, 0.5);
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
  scene.add(hemi, sun);

  // Materials, recolored by applyTheme()
  const mat = {
    desk: new MeshStandardMaterial({ roughness: 0.85 }),
    shell: new MeshStandardMaterial({ roughness: 0.45 }),
    metal: new MeshStandardMaterial({ roughness: 0.38, metalness: 0.25 }),
    screen: new MeshStandardMaterial({ roughness: 0.3 }),
    cable: new MeshStandardMaterial({ roughness: 0.6 }),
    beam: new MeshBasicMaterial({ transparent: true, depthWrite: false }),
    led: new MeshBasicMaterial(),
    solar: new MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 }),
    floor: new ShadowMaterial({ transparent: true }),
  };

  const box = (w: number, h: number, d: number, material: Material | Material[], radius = 0.08) => {
    const mesh = new Mesh<BufferGeometry, Material | Material[]>(new RoundedBoxGeometry(w, h, d, 5, Math.min(radius, h / 2, w / 2, d / 2)), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const at = <T extends Mesh | Group>(object: T, x: number, y: number, z: number) => {
    object.position.set(x, y, z);
    return object;
  };

  // Ground shadow and desk
  const floor = at(new Mesh(new PlaneGeometry(30, 30), mat.floor), 0, -0.52, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor, at(box(7.7, 0.3, 5.3, mat.desk, 0.14), 0, -0.15, 0));

  // Mac Mini, with one slab per container on top
  const miniAt = new Vector3(-1.9, 0, 0.95);
  scene.add(at(box(2.3, 0.62, 2.3, mat.metal, 0.26), miniAt.x, 0.33, miniAt.z));
  const led = at(new Mesh(new SphereGeometry(0.035, 12, 12), mat.led), miniAt.x + 0.8, 0.3, miniAt.z + 1.15);
  scene.add(led);

  const slabs = SERVICES.map(([id, name], i) => {
    const face = makeCanvas(1024, 160);
    const body = new MeshStandardMaterial({ roughness: 0.5 });
    const label = new MeshBasicMaterial({ map: face.texture, transparent: true });
    const group = at(new Group(), miniAt.x, 0.85 + i * 0.37, miniAt.z);
    group.add(box(2, 0.31, 2, body, 0.07));
    // Name on both sides that face the camera
    const front = at(new Mesh(new PlaneGeometry(1.86, 0.29), label), 0, 0, 1.003);
    const side = at(new Mesh(new PlaneGeometry(1.86, 0.29), label), 1.003, 0, 0);
    side.rotation.y = Math.PI / 2;
    group.add(front, side);
    scene.add(group);
    return { id, name, face, body, group, restY: group.position.y, glow: 0 };
  });

  // Monitor with the Grafana chart
  const chart = makeCanvas(768, 460);
  const monitor = at(new Group(), -0.75, 0, -1.8);
  monitor.rotation.y = 0.36;
  const screen = new Mesh(new PlaneGeometry(2.72, 1.62), new MeshBasicMaterial({ map: chart.texture, toneMapped: false }));
  monitor.add(
    at(box(1.1, 0.07, 0.7, mat.metal, 0.03), 0, 0.04, 0),
    at(box(0.18, 1.3, 0.12, mat.metal, 0.04), 0, 0.7, -0.1),
    at(box(2.9, 1.8, 0.12, mat.screen, 0.06), 0, 2.2, 0),
    at(screen, 0, 2.2, 0.064)
  );
  scene.add(monitor);

  // Router
  const routerAt = new Vector3(1.75, 0, -0.35);
  scene.add(at(box(0.95, 0.95, 0.3, mat.shell, 0.12), routerAt.x, 0.48, routerAt.z));

  // Dish on a stand. It lies flat while it reboots.
  const dishAt = new Vector3(3.05, 0, -1.6);
  const dish = at(new Group(), dishAt.x, 1.15, dishAt.z);
  dish.add(box(1.75, 0.1, 1.2, mat.metal, 0.05), at(box(1.63, 0.06, 1.08, mat.shell, 0.03), 0, 0.035, 0), at(box(0.5, 0.12, 0.4, mat.metal, 0.05), 0, -0.1, 0));
  const mast = at(new Mesh(new CylinderGeometry(0.06, 0.06, 1.1, 20), mat.metal), dishAt.x, 0.55, dishAt.z);
  mast.castShadow = true;
  scene.add(dish, mast, at(box(0.8, 0.08, 0.8, mat.metal, 0.03), dishAt.x, 0.04, dishAt.z));

  // Satellite
  const satelliteAt = new Vector3(2.3, 4.6, -2.0);
  const satellite = at(new Group(), satelliteAt.x, satelliteAt.y, satelliteAt.z);
  satellite.add(
    box(0.7, 0.16, 0.42, mat.shell, 0.05),
    at(box(0.98, 0.03, 0.5, mat.solar, 0.01), -0.9, 0, 0),
    at(box(0.98, 0.03, 0.5, mat.solar, 0.01), 0.9, 0, 0)
  );
  satellite.rotation.set(0.35, 0.35, 0.12);
  satellite.children.forEach((part) => (part.castShadow = false)); // too high up to shade the desk
  scene.add(satellite);

  // Phone with the Telegram chat
  const chat = makeCanvas(512, 960);
  const phone = at(new Group(), 0.95, 0.98, 1.85);
  phone.rotation.set(-0.24, 0.42, 0);
  const display = new Mesh(new PlaneGeometry(0.94, 1.76), new MeshBasicMaterial({ map: chat.texture, toneMapped: false }));
  phone.add(box(1.04, 1.88, 0.1, mat.screen, 0.05), at(display, 0, 0, 0.053));
  const stand = at(box(0.7, 0.1, 0.75, mat.metal, 0.04), 0.9, 0.05, 1.75);
  stand.rotation.y = 0.42;
  scene.add(phone, stand);

  // The path to the internet, then down to the phone. Cables are drawn for the
  // first two hops; the rest goes through the air.
  const dishTop = new Vector3(dishAt.x, 1.28, dishAt.z);
  const hops = [
    new CatmullRomCurve3([
      new Vector3(miniAt.x + 1.1, 0.14, miniAt.z - 0.5),
      new Vector3(-0.1, 0.05, 0.35),
      new Vector3(0.9, 0.05, 0.2),
      new Vector3(routerAt.x, 0.14, routerAt.z + 0.16),
    ]),
    new CatmullRomCurve3([
      new Vector3(routerAt.x + 0.4, 0.12, routerAt.z - 0.05),
      new Vector3(2.45, 0.05, -0.5),
      new Vector3(2.85, 0.05, -0.95),
      new Vector3(dishAt.x, 0.14, dishAt.z + 0.1),
    ]),
    new CatmullRomCurve3([dishTop, satelliteAt.clone().add(new Vector3(0, -0.15, 0))]),
    new CatmullRomCurve3([satelliteAt.clone(), new Vector3(2.4, 3.5, 0.4), new Vector3(0.95, 1.9, 1.9)]),
  ];
  hops.slice(0, 2).forEach((curve) => {
    const cable = new Mesh(new TubeGeometry(curve, 40, 0.03, 8), mat.cable);
    cable.castShadow = true;
    scene.add(cable);
  });

  const beamLength = hops[2].getLength();
  const beam = new Mesh(new CylinderGeometry(0.022, 0.022, beamLength, 8), mat.beam);
  beam.position.copy(hops[2].getPointAt(0.5));
  beam.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), hops[2].getPointAt(1).sub(dishTop).normalize());
  scene.add(beam);

  const packetGeometry = new SphereGeometry(0.068, 16, 16);
  const packets = Array.from({ length: PACKETS }, (_, i) => {
    const material = new MeshBasicMaterial();
    const mesh = new Mesh(packetGeometry, material);
    scene.add(mesh);
    return { mesh, material, offset: (i / PACKETS) * 3 };
  });
  const courierMaterial = new MeshBasicMaterial();
  const courier = new Mesh(new SphereGeometry(0.12, 20, 20), courierMaterial);
  courier.visible = false;
  scene.add(courier);

  const anchors: Record<LabelId, Vector3> = {
    mini: new Vector3(miniAt.x - 0.3, 0.05, miniAt.z + 1.6),
    grafana: new Vector3(-0.75, 3.42, -1.8),
    router: new Vector3(routerAt.x, 1.3, routerAt.z),
    dish: new Vector3(dishAt.x + 0.2, 0.05, dishAt.z + 1.25),
    internet: new Vector3(satelliteAt.x, satelliteAt.y + 0.55, satelliteAt.z),
    telegram: new Vector3(1.75, 0.05, 2.35),
  };

  // --- State -------------------------------------------------------------
  let palette: Palette = readPalette();
  let state: SceneState = { down: [], active: null, messages: [] };
  let shown: string[] = []; // messages that have reached the phone
  let queue: string[] = [];
  let flow = 0;
  let gapStart = 3; // stretch of the path with no traffic on it, after a cut
  let gapEnd = 3;
  let courierT = 0;
  let buzz = 0;
  let dishTilt = 1;
  let link = 1;
  let yaw = 0;
  let yawTarget = 0;
  const samples = Array.from({ length: 48 }, (_, i) => 0.3 + 0.08 * Math.sin(i * 0.9) + 0.05 * Math.sin(i * 2.3));
  let sampleClock = 0;
  let sampleIndex = samples.length;

  const drawChart = () => {
    const { ctx, w, h, texture } = chart;
    const light = palette.dark ? palette.ink : palette.surface;
    ctx.fillStyle = css(palette.screen);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(light);
    ctx.font = `600 38px ${FONT}`;
    ctx.fillText("Latency", 44, 74);
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = css(light);
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(44, 140 + i * 84);
      ctx.lineTo(w - 44, 140 + i * 84);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const x = (i: number) => 44 + (i / (samples.length - 1)) * (w - 88);
    const accent = palette.dark ? palette.accent : palette.accent.clone().lerp(palette.surface, 0.45);
    ctx.strokeStyle = css(accent);
    ctx.beginPath();
    let pen = false;
    samples.forEach((v, i) => {
      if (Number.isNaN(v)) {
        pen = false;
        return;
      }
      const y = 392 - v * 250;
      if (pen) ctx.lineTo(x(i), y);
      else ctx.moveTo(x(i), y);
      pen = true;
    });
    ctx.stroke();
    // No data while the internet is down
    ctx.fillStyle = css(palette.dark ? palette.down : palette.down.clone().lerp(palette.surface, 0.3));
    samples.forEach((v, i) => {
      if (Number.isNaN(v)) ctx.fillRect(x(i) - 5, 388, 11, 10);
    });
    texture.needsUpdate = true;
  };

  const drawChat = () => {
    const { ctx, w, h, texture } = chat;
    ctx.fillStyle = css(palette.bg);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(palette.accent);
    ctx.fillRect(0, 0, w, 124);
    ctx.fillStyle = css(palette.accentInk);
    ctx.font = `600 50px ${FONT}`;
    ctx.fillText("Alerts", 40, 80);

    ctx.font = `500 48px ${FONT}`;
    if (shown.length === 0) {
      ctx.fillStyle = css(palette.muted);
      ctx.fillText("No new alerts", 40, 210);
    }
    let y = 160;
    shown.slice(-3).forEach((text) => {
      const lines = wrap(ctx, text, w - 124);
      const height = lines.length * 58 + 44;
      ctx.fillStyle = css(palette.dark ? palette.line : palette.surface);
      ctx.beginPath();
      ctx.roundRect(28, y, w - 56, height, 26);
      ctx.fill();
      ctx.fillStyle = css(palette.ink);
      lines.forEach((line, i) => ctx.fillText(line, 60, y + 66 + i * 58));
      y += height + 22;
    });
    texture.needsUpdate = true;
  };

  const drawSlab = ({ face, name }: (typeof slabs)[number]) => {
    const { ctx, w, h, texture } = face;
    ctx.clearRect(0, 0, w, h);
    ctx.font = `600 96px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff"; // tinted through the material color
    ctx.fillText(name, 44, h / 2 + 6);
    texture.needsUpdate = true;
  };

  const applyTheme = () => {
    palette = readPalette();
    mat.desk.color.copy(palette.desk);
    mat.shell.color.copy(palette.shell);
    mat.metal.color.copy(palette.metal);
    mat.screen.color.copy(palette.screen);
    mat.cable.color.copy(palette.muted);
    mat.solar.color.copy(palette.dark ? palette.line : palette.ink);
    mat.floor.color.copy(palette.dark ? palette.bg.clone().multiplyScalar(0.2) : palette.ink);
    mat.floor.opacity = palette.dark ? 0.5 : 0.13;
    courierMaterial.color.copy(palette.warn);
    hemi.color.copy(palette.surface).lerp(new Color(0xffffff), 0.6);
    hemi.groundColor.copy(palette.line);
    scene.environmentIntensity = palette.dark ? 0.55 : 0.5;
    sun.intensity = palette.dark ? 1.9 : 1.75;
    hemi.intensity = palette.dark ? 0.7 : 0.75;
    slabs.forEach(drawSlab);
    drawChart();
    drawChat();
  };

  // --- Frame -------------------------------------------------------------
  const screenPoint = new Vector3();
  const slabInk = new Color();
  let width = 1;
  let height = 1;

  const placeLabels = () => {
    (Object.keys(anchors) as LabelId[]).forEach((id) => {
      const el = labels[id];
      if (!el) return;
      screenPoint.copy(anchors[id]).project(camera);
      el.style.left = `${(screenPoint.x * 0.5 + 0.5) * 100}%`;
      el.style.top = `${(0.5 - screenPoint.y * 0.5) * 100}%`;
    });
  };

  const update = (dt: number, now: number) => {
    const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-dt * rate));
    const dishUp = !state.down.includes("dish");
    const online = !state.down.includes("internet");

    yaw += (yawTarget - yaw) * ease(6);
    camera.position.copy(cameraRest).sub(target).applyAxisAngle(new Vector3(0, 1, 0), yaw).add(target);
    camera.lookAt(target);

    dishTilt += ((dishUp ? 1 : 0) - dishTilt) * ease(3.5);
    dish.rotation.set(0.5 * dishTilt, 0.35, 0.18 * dishTilt);
    if (!reducedMotion) satellite.position.y = satelliteAt.y + Math.sin(now * 0.7) * 0.06;

    link += ((online ? 1 : 0) - link) * ease(7);
    mat.beam.color.copy(palette.down).lerp(palette.accent, link);
    mat.beam.opacity = 0.12 + 0.3 * link;
    mat.led.color.copy(online ? palette.ok : palette.down);

    slabs.forEach((slab) => {
      slab.glow += ((slab.id === state.active ? 1 : 0) - slab.glow) * ease(8);
      slab.body.color.copy(palette.shell).lerp(palette.accent, slab.glow);
      slab.body.emissive.copy(palette.accent).multiplyScalar(slab.glow * 0.25);
      slab.group.position.x = miniAt.x + slab.glow * 0.16;
      slabInk.copy(palette.ink).lerp(palette.accentInk, slab.glow);
      slab.group.children.slice(1).forEach((m) => ((m as Mesh<BufferGeometry, MeshBasicMaterial>).material.color.copy(slabInk)));
    });

    // Traffic stops at the first hop that doesn't answer
    // Internet traffic comes down from the satellite: `q` runs from 0 there to 3
    // at the Mac Mini. In an outage it stops short of the dish and what had already
    // passed drains away; afterwards it refills from the dish.
    const step = reducedMotion ? 0 : dt * 0.56;
    flow = (flow + step) % 3;
    if (online) {
      gapStart = reducedMotion ? 3 : Math.min(3, gapStart + step);
      gapEnd = Math.min(3, gapEnd + step);
    } else {
      if (gapStart !== BLOCKED_AT) {
        if (gapStart >= 3) gapEnd = BLOCKED_AT;
        gapStart = BLOCKED_AT;
      }
      gapEnd = reducedMotion ? 3 : Math.min(3, gapEnd + step);
    }
    packets.forEach((packet) => {
      const q = (flow + packet.offset) % 3;
      const p = 3 - q;
      const hop = Math.min(2, Math.floor(p));
      const blocked = !online && q < gapStart;
      packet.mesh.visible = q < gapStart || q > gapEnd;
      packet.mesh.position.copy(hops[hop].getPointAt(clamp01(p - hop)));
      const ends = Math.min(clamp01(q / 0.1), clamp01(p / 0.1));
      packet.mesh.scale.setScalar(Math.min(ends, blocked ? clamp01((gapStart - q) / 0.14) : 1) + 0.001);
      packet.material.color.copy(palette.accent).lerp(palette.down, blocked ? clamp01(q / 0.4) : 0);
    });

    // One alert at a time travels the same path, so it can only leave when online
    if (queue.length && online) {
      courierT += reducedMotion ? 9 : dt * 3.1;
      courier.visible = courierT < 4;
      if (courierT >= 4) {
        shown = [...shown, queue[0]];
        queue = queue.slice(1);
        courierT = 0;
        buzz = 1;
        drawChat();
      } else {
        const hop = Math.floor(courierT);
        courier.position.copy(hops[hop].getPointAt(courierT - hop));
      }
    } else courier.visible = false;

    buzz = Math.max(0, buzz - dt * 1.8);
    phone.position.y = 0.98 + (reducedMotion ? 0 : Math.abs(Math.sin(buzz * Math.PI * 2)) * buzz * 0.16);

    sampleClock += dt;
    if (sampleClock > 0.14 && !reducedMotion) {
      sampleClock = 0;
      sampleIndex++;
      samples.shift();
      samples.push(online ? 0.3 + 0.08 * Math.sin(sampleIndex * 0.9) + 0.05 * Math.sin(sampleIndex * 2.3) : NaN);
      drawChart();
    }

    placeLabels();
  };

  const resize = () => {
    const rect = canvas.parentElement!.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  // --- Loop: only runs while the hero is on screen and the tab is visible ---
  let frame = 0;
  let last = 0;
  let onScreen = true;
  let disposed = false;

  const tick = (ms: number) => {
    const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
    last = ms;
    update(dt, ms / 1000);
    renderer.render(scene, camera);
    // With reduced motion, frames are only drawn when something changes
    frame = reducedMotion ? 0 : requestAnimationFrame(tick);
  };
  const start = () => {
    if (disposed || frame || !onScreen || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  });
  const onVisibility = () => (document.hidden ? stop() : start());
  const resizer = new ResizeObserver(() => {
    resize();
    if (!frame) start();
  });
  const theme = new MutationObserver(() => {
    applyTheme();
    if (!frame) start();
  });

  // Drag sideways to look around; vertical swipes still scroll the page
  let dragX: number | null = null;
  const onDown = (e: PointerEvent) => {
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (dragX === null) return;
    yawTarget = Math.max(-MAX_YAW, Math.min(MAX_YAW, yawTarget - (e.clientX - dragX) * 0.004));
    dragX = e.clientX;
    if (!frame) start();
  };
  const onUp = () => (dragX = null);
  const onContextLost = (e: Event) => {
    e.preventDefault();
    stop();
    onLost();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  applyTheme();
  update(0, 0);
  renderer.render(scene, camera);
  visibility.observe(canvas);
  resizer.observe(canvas.parentElement!);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return {
    setState(next) {
      if (next.messages.length < state.messages.length) {
        shown = [];
        queue = [];
        courierT = 0;
        drawChat();
      }
      const known = next.messages.length < state.messages.length ? 0 : state.messages.length;
      queue = [...queue, ...next.messages.slice(known)];
      state = next;
      if (!frame) start();
    },
    snapshot() {
      yaw = yawTarget = 0;
      update(0, 0);
      renderer.render(scene, camera);
      const positions = Object.fromEntries(
        (Object.keys(anchors) as LabelId[]).map((id) => {
          screenPoint.copy(anchors[id]).project(camera);
          return [id, [Math.round((screenPoint.x * 0.5 + 0.5) * 1000) / 10, Math.round((0.5 - screenPoint.y * 0.5) * 1000) / 10]];
        })
      ) as Record<string, [number, number]>;
      return { image: canvas.toDataURL("image/webp", 0.9), labels: positions };
    },
    dispose() {
      disposed = true;
      stop();
      visibility.disconnect();
      resizer.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((m) => {
          const map = (m as MeshBasicMaterial).map as Texture | null | undefined;
          map?.dispose();
          m.dispose();
        });
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
