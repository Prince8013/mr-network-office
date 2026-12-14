// office3d.js — المكتب الـ3D (three.js)
import * as THREE from '../vendor/three.module.min.js';

const AR = `'Cairo','SF Arabic','Geeza Pro','Noto Sans Arabic',Tahoma,sans-serif`;

const PRESETS = {
  overview: { pos: [0.4, 7.4, 11.2], target: [0.2, 1.0, -0.4] },
  reception: { pos: [-2.6, 3.4, 6.6], target: [-4.4, 1.2, 2.2] },
  board: { pos: [0.2, 2.9, 0.6], target: [0, 2.0, -5.6] },
  meeting: { pos: [3.4, 3.3, 7.4], target: [3.9, 1.1, 2.8] },
  dept: { pos: [0, 4.2, 3.6], target: [0, 1.0, -1.4] }
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- نصوص كلوحات ----------
function labelTexture(text, color = '#14162B', bg = 'rgba(255,255,255,.94)', size = 44) {
  const pad = 22;
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  ctx.font = `800 ${size}px ${AR}`;
  const w = Math.min(500, ctx.measureText(text).width + pad * 2);
  const x = (512 - w) / 2;
  ctx.fillStyle = bg;
  roundRect(ctx, x, 20, w, 88, 30);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  return tex(c);
}

function deptSign(name, color) {
  const c = makeCanvas(512, 140);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 140);
  ctx.fillStyle = 'rgba(255,255,255,.97)';
  roundRect(ctx, 6, 6, 500, 128, 28);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, 6, 6, 16, 128, 8);
  ctx.fill();
  ctx.fillStyle = '#14162B';
  ctx.font = `800 56px ${AR}`;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 486, 74);
  return tex(c);
}

function faceTexture(av) {
  const c = makeCanvas(128, 160);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 160);
  const hair = av.hair || '#241A14';
  // عيون
  ctx.fillStyle = '#241A16';
  ctx.beginPath(); ctx.ellipse(44, 74, 7.5, 9, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(84, 74, 7.5, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(47, 70, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(87, 70, 2.6, 0, 7); ctx.fill();
  // حواجب
  ctx.strokeStyle = hair; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(34, 56); ctx.quadraticCurveTo(44, 49, 55, 55); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(73, 55); ctx.quadraticCurveTo(84, 49, 94, 56); ctx.stroke();
  // ابتسامة
  ctx.strokeStyle = '#A8463F'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(50, 106); ctx.quadraticCurveTo(64, 120, 78, 106); ctx.stroke();
  // خدود
  ctx.fillStyle = 'rgba(240,138,138,.30)';
  ctx.beginPath(); ctx.ellipse(30, 96, 11, 6.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(98, 96, 11, 6.5, 0, 0, 7); ctx.fill();
  // أنف
  ctx.strokeStyle = 'rgba(180,120,95,.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(64, 86); ctx.quadraticCurveTo(60, 96, 66, 98); ctx.stroke();
  return tex(c);
}

function boardTexture(state) {
  const W = 640, H = 400;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141733';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1D2145';
  roundRect(ctx, 10, 10, W - 20, H - 20, 22); ctx.fill();
  // عنوان
  ctx.fillStyle = '#fff';
  ctx.font = `800 34px ${AR}`;
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText('لوحة المهام', W - 30, 48);
  const cols = [
    { k: 'new', l: 'جديد', c: '#3B82F6' },
    { k: 'progress', l: 'شغّال', c: '#FFB020' },
    { k: 'review', l: 'مراجعة', c: '#7B5CFA' },
    { k: 'done', l: 'خلص', c: '#22C55E' }
  ];
  const colW = (W - 60) / 4;
  cols.forEach((col, i) => {
    const x = W - 30 - colW * (i + 1) - i * 0;
    const items = state.tasks.filter((t) => t.status === col.k);
    ctx.fillStyle = col.c;
    roundRect(ctx, x + 6, 82, colW - 12, 8, 4); ctx.fill();
    ctx.fillStyle = '#A9B0D6';
    ctx.font = `800 22px ${AR}`;
    ctx.textAlign = 'right';
    ctx.fillText(col.l, x + colW - 16, 112);
    ctx.fillStyle = col.c;
    ctx.font = `800 20px ${AR}`;
    ctx.textAlign = 'left';
    ctx.fillText(String(items.length), x + 14, 112);
    items.slice(0, 4).forEach((t, j) => {
      const y = 140 + j * 58;
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      roundRect(ctx, x + 8, y, colW - 20, 46, 10); ctx.fill();
      ctx.fillStyle = '#E9ECFF';
      ctx.font = `700 17px ${AR}`;
      ctx.textAlign = 'right';
      const txt = t.title.length > 22 ? t.title.slice(0, 21) + '…' : t.title;
      ctx.fillText(txt, x + colW - 18, y + 24);
    });
  });
  return tex(c);
}

function logoTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#12B5A5'); g.addColorStop(1, '#7B5CFA');
  ctx.fillStyle = g;
  roundRect(ctx, 0, 0, 256, 256, 58); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(58, 186); ctx.lineTo(58, 74); ctx.lineTo(100, 130); ctx.lineTo(128, 96); ctx.lineTo(156, 130); ctx.lineTo(198, 74); ctx.lineTo(198, 186); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(58, 186, 16, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(198, 186, 16, 0, 7); ctx.fill();
  return tex(c);
}

export class Office {
  constructor(canvas, handlers = {}) {
    this.canvas = canvas;
    this.h = handlers;
    this.ok = false;
    this.people = [];
    this.selected = null;
    this.dark = true;
    this._raf = 0;
    this._destroyed = false;
    this._clock = new THREE.Clock();
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) {
      this.ok = false;
      return;
    }
    this.ok = true;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#10122a');
    this.scene.fog = new THREE.Fog('#10122a', 22, 42);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camTarget = new THREE.Vector3(0.2, 1.0, -0.4);
    this._autoView = true;
    this.camPos = new THREE.Vector3(...PRESETS.overview.pos);
    this._camPos = this.camPos.clone();
    this._camTarget = this.camTarget.clone();
    this._tween = null;
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    this.room = new THREE.Group();
    this.scene.add(this.room);
    this.dynamic = new THREE.Group();
    this.scene.add(this.dynamic);

    this._lights();
    this._shell();
    this._bindControls();
    this._resize();
    this.ro = new ResizeObserver(() => this._resize());
    this.ro.observe(canvas);
    this._loop();
  }

  // ---------- إضاءة ----------
  _lights() {
    const hemi = new THREE.HemisphereLight(0xfff6ec, 0x8b90b8, 1.25);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfff1dc, 2.1);
    dir.position.set(6, 11, 7);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.left = -10; dir.shadow.camera.right = 10;
    dir.shadow.camera.top = 10; dir.shadow.camera.bottom = -10;
    dir.shadow.camera.near = 1; dir.shadow.camera.far = 32;
    dir.shadow.bias = -0.0009;
    dir.shadow.radius = 3;
    this.scene.add(dir);
    this.dir = dir;
    const fill = new THREE.DirectionalLight(0xbcd0ff, 0.55);
    fill.position.set(-7, 6, -3);
    this.scene.add(fill);
  }

  // ---------- الغرفة ----------
  _shell() {
    const R = this.room;
    const floorC = makeCanvas(256, 256);
    const fc = floorC.getContext('2d');
    fc.fillStyle = '#E9DFD2'; fc.fillRect(0, 0, 256, 256);
    fc.strokeStyle = 'rgba(180,165,145,.45)'; fc.lineWidth = 2;
    fc.strokeRect(0, 0, 256, 256);
    fc.strokeStyle = 'rgba(200,188,170,.35)';
    for (let i = 1; i < 4; i++) {
      fc.beginPath(); fc.moveTo(0, i * 64); fc.lineTo(256, i * 64); fc.stroke();
    }
    const ft = tex(floorC);
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(7, 5);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 11),
      new THREE.MeshStandardMaterial({ map: ft, roughness: 0.82, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    R.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xF7F4FB, roughness: 0.95 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 0.18), wallMat);
    back.position.set(0, 1.9, -5.6);
    back.receiveShadow = true;
    R.add(back);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 11), wallMat);
    left.position.set(-8, 1.9, 0);
    left.receiveShadow = true;
    R.add(left);
    // شريط لون
    const band = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 0.2), new THREE.MeshStandardMaterial({ color: 0x12B5A5 }));
    band.position.set(0, 3.4, -5.5);
    R.add(band);
    const band2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 11), new THREE.MeshStandardMaterial({ color: 0x7B5CFA }));
    band2.position.set(-7.9, 3.4, 0);
    R.add(band2);
    // شبابيك على الحيطة الخلفية
    const winMat = new THREE.MeshStandardMaterial({ color: 0x9ED8FF, emissive: 0x8CC9FF, emissiveIntensity: 0.9, roughness: 0.3 });
    [-3.4, 3.4].forEach((x) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.8), winMat);
      win.position.set(x, 2.35, -5.5);
      R.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 0.06), new THREE.MeshStandardMaterial({ color: 0xE6E2F2 }));
      frame.position.set(x, 2.35, -5.53);
      R.add(frame);
    });
    // لوحات إضاءة بالسقف
    const panelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.1 });
    [[-4, -2], [0.5, -2], [4.5, -2], [-4, 2.5], [0.5, 2.5], [4.5, 2.5]].forEach(([x, z]) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), panelMat);
      p.rotation.x = Math.PI / 2;
      p.position.set(x, 3.55, z);
      R.add(p);
    });
    // لوجو على الحيطة
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: logoTex(), roughness: 0.6 }));
    logo.position.set(-5.9, 2.35, -5.48);
    R.add(logo);
    const logoLbl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.34), new THREE.MeshBasicMaterial({ map: labelTexture('Mr Network', '#14162B', 'rgba(255,255,255,.95)', 46), transparent: true }));
    logoLbl.position.set(-5.9, 1.38, -5.47);
    R.add(logoLbl);

    // استقبال
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const deskFront = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 0.24), new THREE.MeshStandardMaterial({ color: 0x12B5A5, roughness: 0.5 }));
    deskFront.position.set(-3.8, 0.5, 3.5);
    deskFront.castShadow = true; R.add(deskFront);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.1, 0.8), deskMat);
    deskTop.position.set(-3.8, 1.02, 3.15);
    deskTop.castShadow = true; deskTop.receiveShadow = true; R.add(deskTop);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.04), new THREE.MeshStandardMaterial({ color: 0x1B1F3A }));
    mon.position.set(-4.3, 1.28, 3.2); R.add(mon);
    const monG = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), new THREE.MeshBasicMaterial({ map: labelTexture('Mr Network', '#fff', '#0f1630', 40), transparent: true }));
    monG.position.set(-4.3, 1.28, 3.18); R.add(monG);
    // كراسي استقبال
    [[-5.1, 4.5], [-4.1, 4.6]].forEach(([x, z]) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.7), new THREE.MeshStandardMaterial({ color: 0x7B5CFA, roughness: 0.7 }));
      s.position.set(x, 0.5, z); s.castShadow = true; R.add(s);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.1), new THREE.MeshStandardMaterial({ color: 0x7B5CFA, roughness: 0.7 }));
      b.position.set(x, 0.8, z - 0.3); R.add(b);
    });
    // نباتات
    [[-7.2, -4.6], [7.2, -4.7], [-6.9, 4.7]].forEach(([x, z]) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0xE8E2F2, roughness: 0.8 }));
      pot.position.set(x, 0.21, z); pot.castShadow = true; R.add(pot);
      for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3 - i * 0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2FA96B, roughness: 0.9 }));
        leaf.position.set(x + (i - 1) * 0.1, 0.62 + i * 0.22, z + (i % 2 ? 0.08 : -0.06));
        leaf.castShadow = true; R.add(leaf);
      }
    });
    // سجادة
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.0), new THREE.MeshStandardMaterial({ color: 0xD9D3F0, roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.2, 0.012, 0.4);
    rug.receiveShadow = true;
    R.add(rug);

    // غرفة الاجتماعات (حائط زجاج)
    const glass = new THREE.MeshStandardMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0 });
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 4.0), glass);
    g1.position.set(3.4, 1.25, 3.2); R.add(g1);
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 0.08), glass);
    g2.position.set(4.7, 1.25, 1.2); R.add(g2);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xCFC9E4, roughness: 0.4, metalness: 0.3 });
    [[3.4, 0.42, 4.0], [3.4, 2.48, 4.0]].forEach(([x, y, d]) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, d), frameMat);
      f.position.set(x, y, 3.2); R.add(f);
    });
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }));
    table.position.set(4.7, 0.78, 3.1); table.castShadow = true; R.add(table);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.72, 10), frameMat);
    leg.position.set(4.7, 0.36, 3.1); R.add(leg);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const cx = 4.7 + Math.cos(a) * 0.98, cz = 3.1 + Math.sin(a) * 0.9;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.44), new THREE.MeshStandardMaterial({ color: 0x2B2F55, roughness: 0.8 }));
      seat.position.set(cx, 0.46, cz); seat.castShadow = true; R.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.07), new THREE.MeshStandardMaterial({ color: 0x2B2F55, roughness: 0.8 }));
      back.position.set(cx + Math.cos(a) * 0.2, 0.68, cz + Math.sin(a) * 0.2);
      back.rotation.y = -a + Math.PI / 2; R.add(back);
    }
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshBasicMaterial({ map: labelTexture('اجتماع الأسبوع', '#fff', '#141733', 40), transparent: true }));
    screen.position.set(4.7, 2.0, 1.16);
    R.add(screen);
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.02, 0.06), new THREE.MeshStandardMaterial({ color: 0x1B1F3A }));
    screenFrame.position.set(4.7, 2.0, 1.12); R.add(screenFrame);
  }

  // ---------- بناء المحتوى المتغيّر ----------
  build(state) {
    if (!this.ok) return;
    this.state = state;
    this._clear(this.dynamic);
    this.people = [];
    this.pickables = [];

    // لوحة المهام على الحيطة
    this.boardTex = boardTexture(state);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.88),
      new THREE.MeshBasicMaterial({ map: this.boardTex })
    );
    board.position.set(0.4, 2.15, -5.46);
    board.userData = { kind: 'board' };
    this.dynamic.add(board);
    this.pickables.push(board);

    // مناطق الأقسام
    state.depts.forEach((d) => {
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color).multiplyScalar(0.18), roughness: 0.95, transparent: true, opacity: 0.55 });
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.0), mat);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(d.x, 0.02, d.z);
      patch.userData = { kind: 'dept', id: d.id };
      this.dynamic.add(patch);
      this.pickables.push(patch);

      // مكتب + كرسي
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.75), new THREE.MeshStandardMaterial({ color: 0xF3F0FA, roughness: 0.5 }));
      desk.position.set(d.x, 0.74, d.z - 0.55);
      desk.castShadow = true; desk.receiveShadow = true;
      desk.userData = { kind: 'dept', id: d.id };
      this.dynamic.add(desk);
      this.pickables.push(desk);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.06), new THREE.MeshStandardMaterial({ color: 0xCFC9E4, roughness: 0.5 }));
      legs.position.set(d.x, 0.36, d.z - 0.55);
      this.dynamic.add(legs);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color), roughness: 0.75 }));
      chair.position.set(d.x, 0.45, d.z + 0.15);
      chair.castShadow = true; this.dynamic.add(chair);
      // شاشة على المكتب
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.03), new THREE.MeshStandardMaterial({ color: 0x1B1F3A }));
      scr.position.set(d.x, 0.92, d.z - 0.72);
      this.dynamic.add(scr);
      // لوحة اسم القسم
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.37), new THREE.MeshBasicMaterial({ map: deptSign(d.name, d.color), transparent: true }));
      sign.position.set(d.x, 2.15, d.z - 1.02);
      sign.userData = { kind: 'dept', id: d.id };
      this.dynamic.add(sign);
      this.pickables.push(sign);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 6), new THREE.MeshStandardMaterial({ color: 0xCFC9E4 }));
      post.position.set(d.x, 1.0, d.z - 1.02);
      this.dynamic.add(post);
    });

    // الفريق
    const byDept = {};
    state.people.forEach((p) => { (byDept[p.dept] = byDept[p.dept] || []).push(p); });
    state.depts.forEach((d) => {
      const list = byDept[d.id] || [];
      list.forEach((p, i) => {
        const spread = list.length > 1 ? (i - (list.length - 1) / 2) : 0;
        const x = d.x + spread * 1.0;
        const z = d.z + 0.62 + (i % 2) * 0.16;
        const ch = this._character(p, d);
        ch.scale.setScalar(1.12);
        ch.position.set(x, 0, z);
        ch.userData = { kind: 'person', id: p.id };
        this.dynamic.add(ch);
        this.people.push({ id: p.id, group: ch, baseY: 0, phase: Math.random() * Math.PI * 2, ring: ch.userData.ring });
        ch.traverse((o) => { if (o.isMesh) { o.userData.pick = { kind: 'person', id: p.id }; this.pickables.push(o); } });
      });
    });

    this._applyTheme();
  }

  update(state) {
    if (!this.ok) return;
    this.state = state;
    if (this.boardTex) {
      const t = boardTexture(state);
      this.boardTex.dispose();
      this.boardTex = t;
      const b = this.pickables.find((p) => p.userData.kind === 'board');
      if (b) { b.material.map = t; b.material.needsUpdate = true; }
    }
  }

  _character(person, dept) {
    const g = new THREE.Group();
    const av = person.avatar || {};
    const skinM = new THREE.MeshStandardMaterial({ color: av.skin || '#F1C9A5', roughness: 0.62 });
    const dressM = new THREE.MeshStandardMaterial({ color: av.dress || dept.color || '#7B5CFA', roughness: 0.72 });
    const hairM = new THREE.MeshStandardMaterial({ color: av.hair || '#2B1B12', roughness: 0.85 });

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.275, 0.6, 18, 1, false), dressM);
    skirt.position.y = 0.6; skirt.castShadow = true; g.add(skirt);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.42, 18), dressM);
    torso.position.y = 1.12; torso.castShadow = true; g.add(torso);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12), dressM);
    shoulder.position.y = 1.32; shoulder.scale.set(1, 0.7, 1); shoulder.castShadow = true; g.add(shoulder);
    [-1, 1].forEach((s) => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.36, 6, 10), skinM);
      arm.position.set(s * 0.2, 1.06, 0);
      arm.rotation.z = s * 0.13;
      arm.castShadow = true; g.add(arm);
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.12, 6, 10), dressM);
      sleeve.position.set(s * 0.2, 1.24, 0);
      sleeve.rotation.z = s * 0.13;
      g.add(sleeve);
    });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 10), skinM);
    neck.position.y = 1.4; g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.148, 26, 20), skinM);
    head.position.y = 1.55; head.scale.set(1, 1.1, 0.98); head.castShadow = true; g.add(head);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.24), new THREE.MeshBasicMaterial({ map: faceTexture(av), transparent: true }));
    face.position.set(0, 1.545, 0.147);
    g.add(face);

    const style = av.style || 'long';
    // طاقية الشعر بتقف فوق الحواجب عشان الوش يبان
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.153, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.37), hairM);
    capTop.position.y = 1.556;
    g.add(capTop);
    if (style === 'long') {
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.92), hairM);
      back.position.set(0, 1.55, -0.055);
      g.add(back);
      [-1, 1].forEach((sd) => {
        const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.28, 6, 10), hairM);
        strand.position.set(sd * 0.125, 1.36, -0.03);
        g.add(strand);
      });
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 8, 12), hairM);
      tail.position.set(0, 1.4, -0.1);
      tail.scale.set(1.4, 1, 0.55);
      g.add(tail);
    } else if (style === 'curly') {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 0.15 + (i / 8) * Math.PI * 1.3;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), hairM);
        puff.position.set(Math.sin(a) * 0.135, 1.575 + Math.cos(a) * 0.09, -0.02);
        g.add(puff);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.9), hairM);
      back.position.set(0, 1.55, -0.05);
      g.add(back);
    } else if (style === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), hairM);
      bun.position.set(0, 1.665, -0.115);
      g.add(bun);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.7), hairM);
      back.position.set(0, 1.55, -0.045);
      g.add(back);
    } else {
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM);
      back.position.set(0, 1.552, -0.04);
      g.add(back);
      const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hairM);
      sweep.position.set(0.075, 1.6, 0.055);
      sweep.scale.set(1.1, 0.7, 0.8);
      g.add(sweep);
    }

    // اسم فوق الراس
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(person.name, '#14162B', 'rgba(255,255,255,.95)', 42), transparent: true, depthWrite: false }));
    spr.scale.set(1.05, 0.26, 1);
    spr.position.y = 1.94;
    g.add(spr);

    // حلقة اختيار
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.34, 28), new THREE.MeshBasicMaterial({ color: 0x7B5CFA, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    g.add(ring);
    g.userData.ring = ring;
    g.userData.head = head;
    return g;
  }

  select(id) {
    this.selected = id;
    this.people.forEach((p) => {
      if (p.ring) p.ring.material.opacity = p.id === id ? 0.95 : 0;
    });
  }

  focus(key, deptId) {
    if (!this.ok) return;
    this._autoView = false;
    let preset = PRESETS[key] || PRESETS.overview;
    if (key === 'overview' && this._overview) preset = { pos: this._overview.pos.toArray(), target: this._overview.target.toArray() };
    if (key === 'dept' && deptId && this.state) {
      const d = this.state.depts.find((x) => x.id === deptId);
      if (d) preset = { pos: [d.x + 0.6, 3.2, d.z + 3.4], target: [d.x, 1.15, d.z - 0.3] };
    }
    this._tween = {
      fromPos: this.camPos.clone(), toPos: new THREE.Vector3(...preset.pos),
      fromTarget: this.camTarget.clone(), toTarget: new THREE.Vector3(...preset.target),
      t: 0, dur: 0.85
    };
  }

  setTheme(dark) {
    this.dark = dark;
    this._applyTheme();
  }
  _applyTheme() {
    if (!this.ok) return;
    const bg = this.dark ? '#0E1020' : '#EDEFF9';
    this.scene.background = new THREE.Color(bg);
    this.scene.fog = new THREE.Fog(bg, 24, 46);
  }

  _clear(group) {
    while (group.children.length) {
      const c = group.children.pop();
      c.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => { if (m.map && m.map !== this.boardTex) m.map.dispose(); m.dispose(); });
        }
      });
    }
  }

  // ---------- تحكم ----------
  _bindControls() {
    const el = this.canvas;
    let dragging = false, lastX = 0, lastY = 0, moved = 0, downAt = 0, pinch = 0;
    const spherical = () => {
      const off = this.camPos.clone().sub(this.camTarget);
      return { r: off.length(), theta: Math.atan2(off.x, off.z), phi: Math.acos(Math.min(1, Math.max(-1, off.y / off.length()))) };
    };
    const apply = (s) => {
      const r = s.r, phi = s.phi, theta = s.theta;
      const x = this.camTarget.x + r * Math.sin(phi) * Math.sin(theta);
      const y = this.camTarget.y + r * Math.cos(phi);
      const z = this.camTarget.z + r * Math.sin(phi) * Math.cos(theta);
      this.camPos.set(x, Math.max(1.2, y), z);
    };
    const pick = (cx, cy) => {
      const rect = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, this.camera);
      const hits = ray.intersectObjects(this.pickables || [], false);
      if (!hits.length) return null;
      return hits[0].object.userData.pick || null;
    };

    el.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; downAt = Date.now();
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      this._autoView = false;
      const s = spherical();
      s.theta -= dx * 0.005;
      s.phi = Math.min(1.28, Math.max(0.22, s.phi - dy * 0.004));
      apply(s);
      this._tween = null;
    });
    el.addEventListener('pointerup', () => { dragging = false; });
    // الاختيار بالضغط: بنستخدم click عشان يشتغل باللمس والماوس
    el.addEventListener('click', (e) => {
      if (moved > 10) { moved = 0; return; }
      const hit = pick(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.kind === 'person' && this.h.onPerson) this.h.onPerson(hit.id);
      else if (hit.kind === 'dept' && this.h.onZone) this.h.onZone(hit.id);
      else if (hit.kind === 'board' && this.h.onBoard) this.h.onBoard();
    });
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this._autoView = false;
      const s = spherical();
      s.r = Math.min(20, Math.max(5, s.r + e.deltaY * 0.012));
      apply(s);
      this._tween = null;
    }, { passive: false });
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinch) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        const s = spherical();
        s.r = Math.min(20, Math.max(5, s.r * (pinch / d)));
        apply(s);
        pinch = d;
        this._tween = null;
        e.preventDefault();
      }
    }, { passive: false });
    el.addEventListener('touchend', () => { pinch = 0; });
  }

  _resize() {
    if (!this.ok) return;
    const w = this.canvas.clientWidth || 360;
    const h = this.canvas.clientHeight || 300;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this._fit();
  }

  // ضبط الكاميرا تلقائي على قد الغرفة
  _fit() {
    const vFov = (this.camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    const W = 11.2, H = 8.0;
    const dist = Math.max((W / 2) / Math.tan(hFov / 2), (H / 2) / Math.tan(vFov / 2)) * 1.02;
    const pitch = 0.86;
    const t = new THREE.Vector3(0.2, 0.8, 0.1);
    const p = t.clone().add(new THREE.Vector3(0, Math.sin(pitch), Math.cos(pitch)).multiplyScalar(dist));
    this._overview = { pos: p, target: t };
    if (this._autoView) {
      this.camPos.copy(p); this.camTarget.copy(t);
      this._camPos.copy(p); this._camTarget.copy(t);
      this.camera.position.copy(p); this.camera.lookAt(t);
    }
  }

  _loop() {
    if (this._destroyed) return;
    this._raf = requestAnimationFrame(() => this._loop());
    if (document.hidden) return;
    const dt = Math.min(0.05, this._clock.getDelta());
    const t = this._clock.elapsedTime;

    if (this._tween) {
      this._tween.t = Math.min(1, this._tween.t + dt / this._tween.dur);
      const k = 1 - Math.pow(1 - this._tween.t, 3);
      this.camPos.lerpVectors(this._tween.fromPos, this._tween.toPos, k);
      this.camTarget.lerpVectors(this._tween.fromTarget, this._tween.toTarget, k);
      if (this._tween.t >= 1) this._tween = null;
    }

    // حركة هادئة + توجيه للأمام
    const camDir = new THREE.Vector3().subVectors(this.camera.position, this.camTarget);
    const facing = Math.atan2(camDir.x, camDir.z);
    this.people.forEach((p) => {
      const g = p.group;
      const bob = Math.sin(t * 1.5 + p.phase) * 0.012;
      g.position.y = bob;
      let target = facing;
      let diff = ((target - g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      g.rotation.y += diff * Math.min(1, dt * 6);
      if (p.ring) p.ring.material.opacity += ((p.id === this.selected ? 0.9 : 0) - p.ring.material.opacity) * Math.min(1, dt * 8);
    });

    this._camPos.lerp(this.camPos, Math.min(1, dt * 7));
    this._camTarget.lerp(this.camTarget, Math.min(1, dt * 7));
    this.camera.position.copy(this._camPos);
    this.camera.lookAt(this._camTarget);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this._destroyed = true;
    cancelAnimationFrame(this._raf);
    if (this.ro) this.ro.disconnect();
    if (this.renderer) {
      this._clear(this.dynamic);
      this.renderer.dispose();
    }
  }
}
