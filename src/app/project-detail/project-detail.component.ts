import { Component, OnInit, AfterViewInit, OnDestroy, NgZone, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import * as THREE from 'three';

interface ProjectDetail {
  id: string;
  num: string;
  title: string;
  tag: string;
  fullDesc: string;
  canvasId: string;
  bgClass: string;
  location?: string;
  industry?: string;
  services?: string;
  slides?: string[];
}

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css'
})
export class ProjectDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  project: ProjectDetail | null = null;
  currentSlide = 0;
  private slideBusy = false;
  private renderer: THREE.WebGLRenderer | null = null;
  private isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    const projectId = this.route.snapshot.paramMap.get('id');
    this.project = this.getProjectDetails(projectId);
    
    if (!this.project) {
      this.router.navigate(['/']);
      return;
    }

    // ensure at least 4 slides for the vertical film-like slideshow
    if (!this.project.slides) this.project.slides = [];
    while (this.project.slides.length < 4) {
      const src = this.project.slides[this.project.slides.length % Math.max(1, this.project.slides.length)] || this.project.bgClass;
      this.project.slides.push(src);
      // if slides was empty, this will add the bgClass repeatedly; that's acceptable as a fallback
    }
  }

  ngAfterViewInit() {
    if (!this.isBrowser || !this.project) return;

    this.ngZone.runOutsideAngular(() => {
      this.initProjectScene();
    });
  }

  ngOnDestroy() {
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  goBack() {
    this.router.navigate(['/works']);
  }

  goHome() {
    this.router.navigate(['/']);
  }

  changeSlide(direction: number) {
    if (this.slideBusy) return;
    if (!this.project?.slides?.length) {
      return;
    }

    this.slideBusy = true;
    const count = this.project.slides.length;
    this.currentSlide = (this.currentSlide + direction + count) % count;

    // unlock after transition duration (match CSS 450ms)
    setTimeout(() => { this.slideBusy = false; }, 500);
  }

  onSlideshowWheel(event: WheelEvent) {
    event.preventDefault();
    if (this.slideBusy) return;
    if (event.deltaY > 0) {
      this.changeSlide(1);
    } else if (event.deltaY < 0) {
      this.changeSlide(-1);
    }
  }

  private getProjectDetails(id: string | null): ProjectDetail | null {
    const projects: { [key: string]: ProjectDetail } = {
      'virtual-art-gallery': {
        id: 'virtual-art-gallery',
        num: '01',
        title: 'Virtual Art Gallery',
        tag: 'AR · WebGL · Creative Tech',
        fullDesc: 'An augmented reality experience that conjures artwork into your living space — browse curated pieces and watch them materialise on your walls through the lens. Built with Three.js and WebXR, this project pushes the boundaries of browser-based AR, allowing users to transform their physical environment into an immersive digital gallery.',
        canvasId: 'project-canvas',
        bgClass: 'bg1',
        location: 'Global',
        industry: 'Art & Technology',
        services: 'AR Development · WebGL · Three.js · UX Design'
      , slides: ['bg1','bg3','bg5']
      },
      'arcade-ticketing': {
        id: 'arcade-ticketing',
        num: '02',
        title: 'Arcade Ticketing System',
        tag: 'Systems · UI/UX · Web App',
        fullDesc: 'Real-time ticketing, score tracking, and a dashboard that feels like the inside of a neon-lit arcade cabinet. This system handles high-concurrency events with WebSocket-based live updates, featuring a retro-futuristic interface that pays homage to classic arcade aesthetics while delivering modern functionality.',
        canvasId: 'project-canvas',
        bgClass: 'bg2',
        location: 'United States',
        industry: 'Entertainment',
        services: 'Full-Stack Development · WebSocket · UI/UX · Real-time Systems'
      , slides: ['bg2','bg4']
      },
      'gaming-intro': {
        id: 'gaming-intro',
        num: '03',
        title: 'Gaming Intro Sequence',
        tag: 'Motion · Three.js · Animation',
        fullDesc: 'A cinematic intro with dramatic camera sweeps, particle storms, and a title reveal that sets the world\'s tone. Crafted using Three.js and custom shader work, this sequence demonstrates how web technologies can deliver console-quality cinematic experiences directly in the browser.',
        canvasId: 'project-canvas',
        bgClass: 'bg3',
        location: 'Global',
        industry: 'Gaming',
        services: '3D Animation · Shader Development · Motion Design · Three.js'
      , slides: ['bg3','bg1']
      },
      'boutique-website': {
        id: 'boutique-website',
        num: '04',
        title: 'Boutique Website',
        tag: 'E-Commerce · Brand · Web',
        fullDesc: 'Editorial-grade digital home for a fashion boutique — soft textures, micro-animations, and intimate browsing. The site features smooth page transitions, product showcases with 360° views, and a checkout experience that feels as premium as the products themselves.',
        canvasId: 'project-canvas',
        bgClass: 'bg4',
        location: 'France',
        industry: 'Fashion E-Commerce',
        services: 'Web Development · E-Commerce · Brand Identity · UI/UX'
      , slides: ['bg4','bg6']
      },
      'adhd-calm-companion': {
        id: 'adhd-calm-companion',
        num: '05',
        title: 'ADHD Calm Companion',
        tag: 'Productivity · Flutter · UX',
        fullDesc: 'A structured quietude companion to navigate cognitive noise. Guided breathing, gentle tactile feedback, and focus trees. This mobile application uses haptic feedback and calming visualizations to help users manage overwhelm and build sustainable focus habits.',
        canvasId: 'project-canvas',
        bgClass: 'bg5',
        location: 'Global',
        industry: 'Health & Wellness',
        services: 'Mobile Development · UX Research · Haptic Design · Flutter'
      , slides: ['bg5','bg1']
      },
      'gathering-grounds': {
        id: 'gathering-grounds',
        num: '06',
        title: 'Gathering Grounds',
        tag: 'Community · Web · Angular',
        fullDesc: 'A registry for intimate gatherings, quiet rituals, and collaborative events. Real-time invites and shared digital memories. Built with Angular and Firebase, this platform facilitates meaningful connections through event planning, shared photo galleries, and collaborative memory-making.',
        canvasId: 'project-canvas',
        bgClass: 'bg6',
        location: 'Global',
        industry: 'Community & Events',
        services: 'Web Development · Angular · Firebase · Community Design'
      , slides: ['bg6','bg2']
      }
    };

    return projects[id || ''] || null;
  }

  private initProjectScene() {
    const canvas = document.getElementById('project-canvas') as HTMLCanvasElement;
    if (!canvas || !this.project) return;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 5;

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      this.renderer!.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Create a dynamic scene based on project type
    const colors = [0xc4506a, 0x7a9e7e, 0xb8965a];
    const group = new THREE.Group();
    scene.add(group);

    for (let i = 0; i < 8; i++) {
      const w = 0.8 + Math.random() * 0.6;
      const h = 0.6 + Math.random() * 0.4;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: colors[i % 3],
          transparent: true,
          opacity: 0.15 + Math.random() * 0.1,
          side: THREE.DoubleSide
        })
      );
      mesh.position.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3, Math.random() * -2 - 0.5);
      mesh.rotation.z = (Math.random() - 0.5) * 0.4;
      group.add(mesh);
    }

    const pl = new THREE.PointLight(0xc4506a, 2, 10);
    pl.position.set(0, 2, 3);
    scene.add(pl);

    let t = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      t += 0.008;
      group.children.forEach((f, i) => {
        f.position.y += Math.sin(t + i * 0.8) * 0.001;
        f.rotation.z += 0.0002 * (i % 2 ? 1 : -1);
      });
      this.renderer!.render(scene, camera);
    };
    tick();
  }
}
