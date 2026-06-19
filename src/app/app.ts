import { Component, OnInit, AfterViewInit, OnDestroy, NgZone, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import * as THREE from 'three';

interface Petal {
  width: number;
  height: number;
  top: number;
  left: number;
  duration: number;
  delay: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  isDarkMode = true;
  petals: Petal[] = [];
  private animationFrameId: any;
  private renderers: THREE.WebGLRenderer[] = [];
  private isBrowser: boolean;

  // Track lights for real-time theme adjustment
  private heroPointLights: THREE.PointLight[] = [];
  private heroAmbientLight: THREE.AmbientLight | null = null;
  private heroSolidMat: THREE.MeshStandardMaterial | null = null;

  constructor(
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    if (!this.isBrowser) return;

    // Generate random rose petals for the portrait placeholder
    this.generatePetals();

    // Create global ambient particles
    this.createAmbientParticles();

    // Initialize custom cursor tracking
    this.initCustomCursor();
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;

    // Use NgZone.runOutsideAngular for high-performance canvas loops
    this.ngZone.runOutsideAngular(() => {
      this.initHeroScene();
      this.initCard1Scene();
      this.initCard2Scene();
      this.initCard3Scene();
      this.initCard4Scene();
      this.initCard5Scene();
      this.initCard6Scene();
    });
  }

  ngOnDestroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    // Clean up WebGL contexts to prevent leaks
    this.renderers.forEach(renderer => {
      renderer.dispose();
    });
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.body.classList.remove('light-theme');
      this.adjustThreeColors(true);
    } else {
      document.body.classList.add('light-theme');
      this.adjustThreeColors(false);
    }
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private generatePetals() {
    const count = 6;
    for (let i = 0; i < count; i++) {
      this.petals.push({
        width: Math.random() * 5 + 4,
        height: Math.random() * 5 + 8,
        top: Math.random() * 70 + 10,
        left: Math.random() * 70 + 10,
        duration: Math.random() * 4 + 6,
        delay: Math.random() * 4
      });
    }
  }

  private createAmbientParticles() {
    const count = 22;
    const colors = ['rgba(196,80,106,', 'rgba(122,158,126,', 'rgba(184,150,90,'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'pt';
      const c = colors[i % 3];
      const sz = Math.random() * 2.5 + 0.8;
      p.style.cssText = `
        width: ${sz}px;
        height: ${sz}px;
        background: ${c}${(0.2 + Math.random() * 0.45).toFixed(2)});
        left: ${Math.random() * 100}vw;
        bottom: -12px;
        --dx: ${((Math.random() - 0.5) * 180).toFixed(0)}px;
        animation-duration: ${(13 + Math.random() * 14).toFixed(1)}s;
        animation-delay: ${(Math.random() * 22).toFixed(1)}s;
        box-shadow: 0 0 ${sz * 4}px ${c}0.35);
      `;
      document.body.appendChild(p);
    }
  }

  private initCustomCursor() {
    const cursor = document.getElementById('cursor');
    const ring = document.getElementById('cursor-ring');
    if (!cursor || !ring) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = mx + 'px';
      cursor.style.top = my + 'px';
    });

    const animRing = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(animRing);
    };
    animRing();

    // Scale ring on hoverable elements
    const addHoverListeners = () => {
      document.querySelectorAll('a, button, .card, .chip').forEach(el => {
        el.addEventListener('mouseenter', () => {
          ring.style.transform = 'translate(-50%, -50%) scale(1.8)';
          ring.style.borderColor = 'var(--rose-pale)';
        });
        el.addEventListener('mouseleave', () => {
          ring.style.transform = 'translate(-50%, -50%) scale(1)';
          ring.style.borderColor = 'var(--rose-glow)';
        });
      });
    };

    // Run dynamic binding to capture list items
    setTimeout(addHoverListeners, 500);
  }

  /* Three.js Colors Adjuster */
  private adjustThreeColors(isDark: boolean) {
    // Hero object material change
    if (this.heroSolidMat) {
      this.heroSolidMat.color.setHex(isDark ? 0x3d0f1e : 0x8f4858);
      this.heroSolidMat.roughness = isDark ? 0.55 : 0.2;
    }
    // Hero Ambient lighting change
    if (this.heroAmbientLight) {
      this.heroAmbientLight.color.setHex(isDark ? 0x1a0a20 : 0xfcf8ec);
      this.heroAmbientLight.intensity = isDark ? 2 : 1.5;
    }
    // Hero Point lighting change
    if (this.heroPointLights.length >= 3) {
      this.heroPointLights[0].intensity = isDark ? 5 : 3.5;
      this.heroPointLights[1].intensity = isDark ? 2.5 : 1.5;
      this.heroPointLights[2].intensity = isDark ? 1.5 : 1.0;
    }
  }

  /* HERO SCENE */
  private initHeroScene() {
    const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Displaced sphere = organic cottagecore rose seed form
    const geo = new THREE.IcosahedronGeometry(1.15, 5);
    const pos = geo.attributes['position'];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const d = Math.sin(x * 4.2 + 1) * Math.cos(y * 3.8) * Math.sin(z * 4.5 + 0.5) * 0.28
              + Math.sin(x * 8) * Math.cos(z * 7) * 0.06;
      pos.setXYZ(i, x * (1 + d), y * (1 + d), z * (1 + d));
    }
    geo.computeVertexNormals();

    this.heroSolidMat = new THREE.MeshStandardMaterial({
      color: 0x3d0f1e,
      roughness: 0.55,
      metalness: 0.35
    });
    const mainMesh = new THREE.Mesh(geo, this.heroSolidMat);
    scene.add(mainMesh);

    // Wireframe structure
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc4506a,
      wireframe: true,
      transparent: true,
      opacity: 0.1
    });
    const wireMesh = new THREE.Mesh(geo, wireMat);
    scene.add(wireMesh);

    // Inner core
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x8b1a2e,
      transparent: true,
      opacity: 0.28
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), coreMat);
    scene.add(core);

    // Orbiting dust cloud particles
    const orbG = new THREE.Group();
    scene.add(orbG);
    for (let i = 0; i < 80; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = 1.55 + Math.random() * 0.9;
      const pm = new THREE.MeshBasicMaterial({
        color: Math.random() > 0.45 ? 0xc4506a : (Math.random() > 0.5 ? 0x7a9e7e : 0xb8965a),
        transparent: true,
        opacity: 0.15 + Math.random() * 0.55
      });
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.012 + Math.random() * 0.01, 6, 6), pm);
      p.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
      orbG.add(p);
    }

    // Orbiting torus ring
    const ringGeo = new THREE.TorusGeometry(1.7, 0.008, 8, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc4506a,
      transparent: true,
      opacity: 0.18
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    scene.add(ring);

    // Ambient & Point Lighting
    this.heroAmbientLight = new THREE.AmbientLight(0x1a0a20, 2);
    scene.add(this.heroAmbientLight);

    const pl1 = new THREE.PointLight(0xc4506a, 5, 9);
    pl1.position.set(2.2, 1.8, 2);
    scene.add(pl1);
    this.heroPointLights.push(pl1);

    const pl2 = new THREE.PointLight(0x7a9e7e, 2.5, 7);
    pl2.position.set(-2.5, -1.2, 1.5);
    scene.add(pl2);
    this.heroPointLights.push(pl2);

    const pl3 = new THREE.PointLight(0xb8965a, 1.5, 6);
    pl3.position.set(0, 3, -1);
    scene.add(pl3);
    this.heroPointLights.push(pl3);

    let hx = 0, hy = 0, t = 0;
    const parentEl = canvas.parentElement;
    if (parentEl) {
      parentEl.addEventListener('mousemove', (e) => {
        const b = canvas.getBoundingClientRect();
        hx = ((e.clientX - b.left) / b.width - 0.5) * 2;
        hy = ((e.clientY - b.top) / b.height - 0.5) * 2;
      });
    }

    const tick = () => {
      this.animationFrameId = requestAnimationFrame(tick);
      t += 0.007;

      mainMesh.rotation.y += 0.0038;
      mainMesh.rotation.x += 0.0018;
      wireMesh.rotation.copy(mainMesh.rotation);

      orbG.rotation.y += 0.0025;
      orbG.rotation.x += hy * 0.015;
      orbG.rotation.z += hx * 0.01;

      ring.rotation.z += 0.002;

      pl1.position.x = Math.sin(t) * 2.8;
      pl1.position.y = Math.cos(t * 0.65) * 2.2;

      const s = 1 + Math.sin(t * 1.4) * 0.018;
      mainMesh.scale.setScalar(s);
      wireMesh.scale.setScalar(s);

      coreMat.opacity = 0.2 + Math.sin(t * 2) * 0.1;

      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 1: Virtual Art Gallery (Floating Portals) */
  private initCard1Scene() {
    const canvas = document.getElementById('c1') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
    camera.position.z = 5.5;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const group = new THREE.Group();
    scene.add(group);

    const cols = [0xc4506a, 0x7a9e7e, 0xb8965a, 0x4a1525, 0x8b2d3d];
    for (let i = 0; i < 6; i++) {
      const w = 0.9 + Math.random() * 0.7;
      const h = 0.7 + Math.random() * 0.55;
      const f = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: cols[i % 5],
          transparent: true,
          opacity: 0.12 + Math.random() * 0.14,
          side: THREE.DoubleSide
        })
      );
      f.position.set((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3.5, Math.random() * -2.5 - 0.5);
      f.rotation.z = (Math.random() - 0.5) * 0.5;

      const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h));
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({
          color: cols[i % 5],
          transparent: true,
          opacity: 0.35
        })
      );
      line.position.copy(f.position);
      line.rotation.copy(f.rotation);

      group.add(f);
      group.add(line);
    }

    const pl = new THREE.PointLight(0xc4506a, 2.5, 12);
    pl.position.set(0, 2.5, 3);
    scene.add(pl);

    let t = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.009;
      group.children.forEach((f, i) => {
        f.position.y += Math.sin(t + i * 0.9) * 0.0008;
        f.rotation.z += 0.0003 * (i % 2 ? 1 : -1);
      });
      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 2: Arcade Ticketing (Neon Grids & wireframe cubes) */
  private initCard2Scene() {
    const canvas = document.getElementById('c2') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 3, 5);
    camera.lookAt(0, 0, 0);

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const gMat = new THREE.LineBasicMaterial({ color: 0x4a1525, transparent: true, opacity: 0.5 });
    for (let i = -6; i <= 6; i++) {
      const hg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, i), new THREE.Vector3(6, 0, i)]);
      const vg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(i, 0, -6), new THREE.Vector3(i, 0, 6)]);
      scene.add(new THREE.Line(hg, gMat));
      scene.add(new THREE.Line(vg, gMat));
    }

    const cubeG = new THREE.Group();
    scene.add(cubeG);
    for (let i = 0; i < 12; i++) {
      const s = 0.15 + Math.random() * 0.2;
      const c = new THREE.Mesh(
        new THREE.BoxGeometry(s, s, s),
        new THREE.MeshBasicMaterial({
          color: [0x8b2d3d, 0x3d5442, 0xb8965a][i % 3],
          transparent: true,
          opacity: 0.6,
          wireframe: true
        })
      );
      c.position.set((Math.random() - 0.5) * 8, Math.random() * 0.5 + 0.1, (Math.random() - 0.5) * 8);
      cubeG.add(c);
    }

    const pl = new THREE.PointLight(0x8b2d3d, 3, 10);
    pl.position.set(0, 4, 0);
    scene.add(pl);

    let t = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.012;
      cubeG.children.forEach((c, i) => {
        c.position.y = 0.1 + Math.sin(t + i * 0.7) * 0.15;
        c.rotation.x += 0.008;
        c.rotation.z += 0.006;
      });
      pl.position.x = Math.sin(t) * 4;
      pl.position.z = Math.cos(t * 0.7) * 4;
      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 3: Game Intro Sequence (Cinematic star particles) */
  private initCard3Scene() {
    const canvas = document.getElementById('c3') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 5;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const pts: number[] = [];
    const speeds: number[] = [];
    const cols: number[] = [];
    for (let i = 0; i < 200; i++) {
      pts.push((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
      speeds.push((Math.random() - 0.5) * 0.015, (Math.random() - 0.5) * 0.015, (Math.random() - 0.5) * 0.01);
      cols.push(Math.random() > 0.5 ? 1 : 0.5, Math.random() * 0.3, Math.random() > 0.6 ? 0.5 : 0.2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const mat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.8 });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    const pl = new THREE.PointLight(0xc4506a, 4, 8);
    pl.position.set(0, 0, 2);
    scene.add(pl);

    let t = 0;
    const posArr = geo.attributes['position'].array as Float32Array;
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.01;
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i] += speeds[i];
        posArr[i + 1] += speeds[i + 1];
        posArr[i + 2] += speeds[i + 2];
        if (Math.abs(posArr[i]) > 3) speeds[i] *= -1;
        if (Math.abs(posArr[i + 1]) > 3) speeds[i + 1] *= -1;
        if (Math.abs(posArr[i + 2]) > 2) speeds[i + 2] *= -1;
      }
      geo.attributes['position'].needsUpdate = true;
      particles.rotation.y += 0.003;
      pl.position.x = Math.sin(t) * 2;
      pl.position.y = Math.cos(t * 0.8) * 1.5;
      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 4: Boutique Website (Sine Wave Cloth) */
  private initCard4Scene() {
    const canvas = document.getElementById('c4') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 2.5, 4.5);
    camera.lookAt(0, 0, 0);

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const size = 3;
    const segments = 16;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xb8965a,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);

    let t = 0;
    const pos = geo.attributes['position'];
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.02;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = Math.sin(x * 2.5 + t) * Math.cos(y * 2.5 + t) * 0.22;
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
      mesh.rotation.z += 0.0015;
      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 5: ADHD Calm Companion (Pulsing Concentric Rings) */
  private initCard5Scene() {
    const canvas = document.getElementById('c5') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 4;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const ringCount = 4;
    const rings: THREE.Mesh[] = [];
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    for (let i = 0; i < ringCount; i++) {
      const radius = 0.35 + i * 0.32;
      const ringGeo = new THREE.RingGeometry(radius, radius + 0.015, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x7a9e7e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6 - i * 0.12
      });
      const mesh = new THREE.Mesh(ringGeo, ringMat);
      rings.push(mesh);
      ringGroup.add(mesh);
    }

    let t = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.025;
      rings.forEach((mesh, idx) => {
        const scaleVal = 1 + Math.sin(t - idx * 0.7) * 0.12;
        mesh.scale.setScalar(scaleVal);
        mesh.rotation.z += 0.002 * (idx + 1);
      });
      renderer.render(scene, camera);
    };
    tick();
  }

  /* CARD 6: Gathering Grounds / Events App (Constellation grid) */
  private initCard6Scene() {
    const canvas = document.getElementById('c6') as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderers.push(renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 5.5;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const nodeCount = 35;
    const nodes: THREE.Vector3[] = [];
    const velocities: THREE.Vector3[] = [];
    const colors: number[] = [];
    
    for (let i = 0; i < nodeCount; i++) {
      nodes.push(new THREE.Vector3(
        (Math.random() - 0.5) * 5.5,
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 1.5
      ));
      velocities.push(new THREE.Vector3(
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.005
      ));
      colors.push(0xc4506a);
    }

    const ptsGeo = new THREE.BufferGeometry();
    const ptsMat = new THREE.PointsMaterial({ size: 0.08, color: 0xe8a0b0, transparent: true, opacity: 0.8 });
    const ptsMesh = new THREE.Points(ptsGeo, ptsMat);
    scene.add(ptsMesh);

    const lineMat = new THREE.LineBasicMaterial({ color: 0xc4506a, transparent: true, opacity: 0.18 });
    let lineMesh = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
    scene.add(lineMesh);

    const tick = () => {
      requestAnimationFrame(tick);
      
      const positions: number[] = [];
      nodes.forEach((node, idx) => {
        node.add(velocities[idx]);

        if (Math.abs(node.x) > 2.8) velocities[idx].x *= -1;
        if (Math.abs(node.y) > 1.8) velocities[idx].y *= -1;
        if (Math.abs(node.z) > 0.8) velocities[idx].z *= -1;

        positions.push(node.x, node.y, node.z);
      });

      ptsGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      ptsGeo.attributes['position'].needsUpdate = true;

      const linePositions: number[] = [];
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          const dist = nodes[i].distanceTo(nodes[j]);
          if (dist < 1.05) {
            linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
            linePositions.push(nodes[j].x, nodes[j].y, nodes[j].z);
          }
        }
      }

      scene.remove(lineMesh);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      lineMesh = new THREE.LineSegments(lineGeo, lineMat);
      scene.add(lineMesh);

      renderer.render(scene, camera);
    };
    tick();
  }
}
