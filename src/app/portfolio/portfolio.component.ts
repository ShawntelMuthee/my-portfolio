import { Component, OnInit, AfterViewInit, OnDestroy, HostListener, NgZone, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import * as THREE from 'three';

interface Project {
  id: string;
  num: string;
  title: string;
  tag: string;
  desc: string;
  canvasId: string;
  bgClass: string;
  slides: string[];
}

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements OnInit, AfterViewInit, OnDestroy {
  projects: Project[] = [
    {
      id: 'virtual-art-gallery',
      num: '01',
      title: 'Virtual Art Gallery',
      tag: 'AR · WebGL · Creative Tech',
      desc: 'An augmented reality experience that conjures artwork into your living space — browse curated pieces and watch them materialise on your walls through the lens.',
      canvasId: 'c1',
      bgClass: 'bg1',
      slides: ['bg1', 'bg3', 'bg5', 'bg2']
    },
    {
      id: 'arcade-ticketing',
      num: '02',
      title: 'Arcade Ticketing System',
      tag: 'Systems · UI/UX · Web App',
      desc: 'Real-time ticketing, score tracking, and a dashboard that feels like the inside of a neon-lit arcade cabinet.',
      canvasId: 'c2',
      bgClass: 'bg2',
      slides: ['bg2', 'bg4', 'bg1', 'bg5']
    },
    {
      id: 'gaming-intro',
      num: '03',
      title: 'Gaming Intro Sequence',
      tag: 'Motion · Three.js · Animation',
      desc: 'A cinematic intro with dramatic camera sweeps, particle storms, and a title reveal that sets the world\'s tone.',
      canvasId: 'c3',
      bgClass: 'bg3',
      slides: ['bg3', 'bg1', 'bg6', 'bg4']
    },
    {
      id: 'boutique-website',
      num: '04',
      title: 'Boutique Website',
      tag: 'E-Commerce · Brand · Web',
      desc: 'Editorial-grade digital home for a fashion boutique — soft textures, micro-animations, and intimate browsing.',
      canvasId: 'c4',
      bgClass: 'bg4',
      slides: ['bg4', 'bg6', 'bg2', 'bg3']
    },
    {
      id: 'adhd-calm-companion',
      num: '05',
      title: 'ADHD Calm Companion',
      tag: 'Productivity · Flutter · UX',
      desc: 'A structured quietude companion to navigate cognitive noise. Guided breathing, gentle tactile feedback, and focus trees.',
      canvasId: 'c5',
      bgClass: 'bg5',
      slides: ['bg5', 'bg6', 'bg1', 'bg2']
    },
    {
      id: 'gathering-grounds',
      num: '06',
      title: 'Gathering Grounds',
      tag: 'Community · Web · Angular',
      desc: 'A registry for intimate gatherings, quiet rituals, and collaborative events. Real-time invites and shared digital memories.',
      canvasId: 'c6',
      bgClass: 'bg6',
      slides: ['bg6', 'bg4', 'bg2', 'bg5']
    }
  ];

  private renderers: THREE.WebGLRenderer[] = [];
  private isBrowser: boolean;
  public activeProjectId: string | null = null;
  public isOverlayOpen = false;
  public isClosingOverlay = false;
  public overlayExpanded = false;
  public detailsVisible = false;
  public activeSlide = 0;
  public slideBusy = false;
  public overlayStyle: { [key: string]: string } = {};
  private overlayStartTransform: string | null = null;
  private closeTimeout: number | null = null;

  constructor(
    private router: Router,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    if (!this.isBrowser) return;
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;

    this.ngZone.runOutsideAngular(() => {
      this.initCard1Scene();
      this.initCard2Scene();
      this.initCard3Scene();
      this.initCard4Scene();
      this.initCard5Scene();
      this.initCard6Scene();
    });
  }

  ngOnDestroy() {
    this.renderers.forEach(renderer => {
      renderer.dispose();
    });
  }

  viewProject(id: string, event: MouseEvent) {
    event.stopPropagation();
    const card = (event.target as HTMLElement).closest('.portfolio-card') as HTMLElement | null;
    this.openOverlay(id, card);
  }

  private openOverlay(id: string, cardElement: HTMLElement | null) {
    this.activeProjectId = id;
    this.activeSlide = 0;
    this.slideBusy = false;
    this.overlayExpanded = false;
    this.detailsVisible = false;
    this.isClosingOverlay = false;
    this.isOverlayOpen = true;

    const finalTop = window.innerHeight * 0.05;
    const finalLeft = window.innerWidth * 0.05;
    const finalWidth = window.innerWidth * 0.44;
    const finalHeight = window.innerHeight * 0.86;

    if (cardElement) {
      const rect = cardElement.getBoundingClientRect();
      const dx = rect.left - finalLeft;
      const dy = rect.top - finalTop;
      const sx = rect.width / finalWidth;
      const sy = rect.height / finalHeight;
      this.overlayStartTransform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
    } else {
      this.overlayStartTransform = 'none';
    }

    this.overlayStyle = {
      top: `${finalTop}px`,
      left: `${finalLeft}px`,
      width: `${finalWidth}px`,
      height: `${finalHeight}px`,
      transform: this.overlayStartTransform ?? 'none',
      transformOrigin: 'top left',
      transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
    };

    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      this.overlayExpanded = true;
      this.overlayStyle = {
        ...this.overlayStyle,
        transform: 'none',
      };
      this.showDetailsPanel();
    });
  }

  private showDetailsPanel() {
    window.clearTimeout(this.closeTimeout ?? undefined);
    this.closeTimeout = window.setTimeout(() => {
      this.detailsVisible = true;
    }, 220);
  }

  closeOverlay() {
    if (this.isClosingOverlay) return;
    this.isClosingOverlay = true;
    this.detailsVisible = false;
    this.overlayExpanded = false;
    if (this.overlayStartTransform) {
      this.overlayStyle = {
        ...this.overlayStyle,
        transform: this.overlayStartTransform,
      };
    }
    this.isOverlayOpen = false;
    window.clearTimeout(this.closeTimeout ?? undefined);
    this.closeTimeout = window.setTimeout(() => {
      this.isClosingOverlay = false;
      this.activeProjectId = null;
      this.overlayStyle = {};
      document.body.style.overflow = '';
    }, 360);
  }

  onOverlayClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.classList.contains('overlay-backdrop')) {
      this.closeOverlay();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (this.isOverlayOpen && event.key === 'Escape') {
      this.closeOverlay();
    }
  }

  public changeSlide(direction: number) {
    const project = this.activeProject;
    if (!project || this.slideBusy) return;
    this.slideBusy = true;
    this.activeSlide = (this.activeSlide + direction + project.slides.length) % project.slides.length;
    window.setTimeout(() => {
      this.slideBusy = false;
    }, 420);
  }


  onOverlayWheel(event: WheelEvent) {
    event.preventDefault();
    if (this.slideBusy) return;
    if (event.deltaY > 0) {
      this.changeSlide(1);
    } else if (event.deltaY < 0) {
      this.changeSlide(-1);
    }
  }

  get activeProject(): Project | null {
    return this.projects.find(project => project.id === this.activeProjectId) || null;
  }

  goHome() {
    this.router.navigate(['/']);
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
