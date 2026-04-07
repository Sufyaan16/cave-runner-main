/* eslint-disable linebreak-style */
import {
  AdditiveBlending,
  BoxGeometry,
  Clock,
  Color,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

type DistortionMode =
  | 'turbulentDistortion'
  | 'mountainDistortion'
  | 'xyDistortion'
  | 'LongRaceDistortion'
  | 'deepDistortion'
  | 'none';

type LightPalette = {
  roadColor: number;
  islandColor: number;
  background: number;
  shoulderLines: number;
  brokenLines: number;
  leftCars: number[];
  rightCars: number[];
  sticks: number;
};

export type HyperspeedOptions = {
  onSpeedUp?: () => void;
  onSlowDown?: () => void;
  distortion: DistortionMode;
  length: number;
  roadWidth: number;
  islandWidth: number;
  lanesPerRoad: number;
  fov: number;
  fovSpeedUp: number;
  speedUp: number;
  carLightsFade: number;
  totalSideLightSticks: number;
  lightPairsPerRoadWay: number;
  shoulderLinesWidthPercentage: number;
  brokenLinesWidthPercentage: number;
  brokenLinesLengthPercentage: number;
  lightStickWidth: [number, number];
  lightStickHeight: [number, number];
  movingAwaySpeed: [number, number];
  movingCloserSpeed: [number, number];
  carLightsLength: [number, number];
  carLightsRadius: [number, number];
  carWidthPercentage: [number, number];
  carShiftX: [number, number];
  carFloorSeparation: [number, number];
  colors: LightPalette;
};

const basePreset = {
  onSpeedUp: () => {},
  onSlowDown: () => {},
  length: 400,
  roadWidth: 10,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,
  totalSideLightSticks: 50,
  lightPairsPerRoadWay: 50,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5] as [number, number],
  lightStickHeight: [1.3, 1.7] as [number, number],
  movingAwaySpeed: [60, 80] as [number, number],
  movingCloserSpeed: [-120, -160] as [number, number],
  carLightsLength: [400 * 0.05, 400 * 0.15] as [number, number],
  carLightsRadius: [0.05, 0.14] as [number, number],
  carWidthPercentage: [0.3, 0.5] as [number, number],
  carShiftX: [-0.2, 0.2] as [number, number],
  carFloorSeparation: [0.05, 1] as [number, number],
  colors: {
    roadColor: 0x080808,
    islandColor: 0x0a0a0a,
    background: 0x000000,
    shoulderLines: 0x131318,
    brokenLines: 0x131318,
    leftCars: [0xd856bf, 0x6750a2, 0xc247ac],
    rightCars: [0x03b3c3, 0x0e5ea5, 0x324555],
    sticks: 0x03b3c3,
  },
};

export const hyperspeedPresets: Record<string, HyperspeedOptions> = {
  one: {
    ...basePreset,
    distortion: 'turbulentDistortion',
    totalSideLightSticks: 20,
    lightPairsPerRoadWay: 40,
    carLightsLength: [400 * 0.03, 400 * 0.2],
    carShiftX: [-0.8, 0.8],
    carFloorSeparation: [0, 5],
  },
  two: {
    ...basePreset,
    distortion: 'mountainDistortion',
    roadWidth: 9,
    colors: {
      ...basePreset.colors,
      leftCars: [0xff102a, 0xeb383e, 0xff102a],
      rightCars: [0xdadafa, 0xbebae3, 0x8f97e4],
      sticks: 0xdadafa,
    },
  },
  three: {
    ...basePreset,
    distortion: 'xyDistortion',
    roadWidth: 9,
    speedUp: 3,
    lightPairsPerRoadWay: 30,
    lightStickWidth: [0.02, 0.05],
    lightStickHeight: [0.3, 0.7],
    movingAwaySpeed: [20, 50],
    movingCloserSpeed: [-230, -150],
    carLightsLength: [400 * 0.05, 400 * 0.2],
    carLightsRadius: [0.03, 0.08],
    carWidthPercentage: [0.1, 0.5],
    carShiftX: [-0.5, 0.5],
    carFloorSeparation: [0, 0.1],
    colors: {
      ...basePreset.colors,
      leftCars: [0x7d0d1b, 0xa90519, 0xff102a],
      rightCars: [0xf1eece, 0xe6e2b1, 0xdfd98a],
      sticks: 0xf1eece,
    },
  },
  four: {
    ...basePreset,
    distortion: 'LongRaceDistortion',
    islandWidth: 5,
    lanesPerRoad: 2,
    lightPairsPerRoadWay: 70,
    colors: {
      ...basePreset.colors,
      leftCars: [0xff5f73, 0xe74d60, 0xff102a],
      rightCars: [0xa4e3e6, 0x80d1d4, 0x53c2c6],
      sticks: 0xa4e3e6,
    },
  },
  five: {
    ...basePreset,
    distortion: 'turbulentDistortion',
    roadWidth: 9,
    colors: {
      ...basePreset.colors,
      leftCars: [0xdc5b20, 0xdca320, 0xdc2020],
      rightCars: [0x334bf7, 0xe5e6ed, 0xbfc6f3],
      sticks: 0xc5e8eb,
    },
  },
  six: {
    ...basePreset,
    distortion: 'deepDistortion',
    roadWidth: 18,
    colors: {
      ...basePreset.colors,
      leftCars: [0xff322f, 0xa33010, 0xa81508],
      rightCars: [0xfdfdf0, 0xf3dea0, 0xe2bb88],
      sticks: 0xfdfdf0,
    },
  },
};

type MovingMesh = Mesh & {
  userData: {
    speed: number;
    loopStart: number;
    loopEnd: number;
  };
};

export default class Hyperspeed {
  private parent: HTMLElement;

  private options: HyperspeedOptions;

  private scene: Scene;

  private camera: PerspectiveCamera;

  private renderer: WebGLRenderer;

  private clock = new Clock();

  private rafId = 0;

  private movingMeshes: MovingMesh[] = [];

  private readonly handleResize = () => {
    const width = Math.max(1, this.parent.clientWidth);
    const height = Math.max(1, this.parent.clientHeight);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  constructor(parent: HTMLElement, effectOptions: Partial<HyperspeedOptions> = {}) {
    this.parent = parent;

    const fallback = hyperspeedPresets.one;
    this.options = {
      ...fallback,
      ...effectOptions,
      colors: {
        ...fallback.colors,
        ...(effectOptions.colors || {}),
      },
    };

    this.scene = new Scene();
    this.scene.background = new Color(this.options.colors.background);

    this.camera = new PerspectiveCamera(this.options.fov, 1, 0.1, this.options.length + 350);
    this.camera.position.set(0, 5.4, 14);

    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.parent.appendChild(this.renderer.domElement);

    this.buildRoad();
    this.buildLaneDashes();
    this.buildSideSticks();
    this.buildCarLights();

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.animate();
  }

  private static createMovingMesh(
    geometry: BoxGeometry,
    material: MeshBasicMaterial,
    speed: number,
    loopStart: number,
    loopEnd: number,
  ): MovingMesh {
    const mesh = new Mesh(geometry, material) as unknown as MovingMesh;
    mesh.userData = {
      speed,
      loopStart,
      loopEnd,
    };
    return mesh;
  }

  private buildRoad() {
    const roadMaterial = new MeshBasicMaterial({ color: this.options.colors.roadColor });
    const islandMaterial = new MeshBasicMaterial({ color: this.options.colors.islandColor });

    const roadHeight = this.options.length;
    const roadGeo = new BoxGeometry(this.options.roadWidth, 0.05, roadHeight);

    const leftRoad = new Mesh(roadGeo, roadMaterial);
    const rightRoad = new Mesh(roadGeo, roadMaterial);

    const roadOffset = this.options.roadWidth / 2 + this.options.islandWidth / 2;
    leftRoad.position.set(-roadOffset, -0.6, -roadHeight / 2);
    rightRoad.position.set(roadOffset, -0.6, -roadHeight / 2);

    const islandGeo = new BoxGeometry(this.options.islandWidth, 0.08, roadHeight);
    const island = new Mesh(islandGeo, islandMaterial);
    island.position.set(0, -0.58, -roadHeight / 2);

    this.scene.add(leftRoad, rightRoad, island);
  }

  private buildLaneDashes() {
    const dashMaterial = new MeshBasicMaterial({
      color: this.options.colors.brokenLines,
      transparent: true,
      opacity: 0.85,
      blending: AdditiveBlending,
    });

    const dashLength = Math.max(3, this.options.brokenLinesLengthPercentage * 16);
    const dashWidth = Math.max(
      0.07,
      this.options.roadWidth * this.options.brokenLinesWidthPercentage * 0.1,
    );
    const dashGeo = new BoxGeometry(dashWidth, 0.02, dashLength);

    const laneCount = Math.max(1, this.options.lanesPerRoad - 1);
    const laneGap = this.options.roadWidth / this.options.lanesPerRoad;
    const roadOffset = this.options.roadWidth / 2 + this.options.islandWidth / 2;

    for (let side = -1; side <= 1; side += 2) {
      const sideOffset = side * roadOffset;
      for (let lane = 0; lane < laneCount; lane += 1) {
        const laneShift = -this.options.roadWidth / 2 + laneGap * (lane + 1);

        for (let i = 0; i < 18; i += 1) {
          const dash = Hyperspeed.createMovingMesh(
            dashGeo,
            dashMaterial,
            MathUtils.randFloat(70, 95),
            20,
            -this.options.length,
          );
          dash.position.set(sideOffset + laneShift, -0.53, -20 - i * 25);
          this.movingMeshes.push(dash);
          this.scene.add(dash);
        }
      }
    }
  }

  private buildSideSticks() {
    const stickMaterial = new MeshBasicMaterial({
      color: this.options.colors.sticks,
      transparent: true,
      opacity: 1 - this.options.carLightsFade,
      blending: AdditiveBlending,
    });

    const roadOffset = this.options.roadWidth + this.options.islandWidth / 2;

    for (let i = 0; i < this.options.totalSideLightSticks; i += 1) {
      const width = MathUtils.randFloat(
        this.options.lightStickWidth[0],
        this.options.lightStickWidth[1],
      );
      const height = MathUtils.randFloat(
        this.options.lightStickHeight[0],
        this.options.lightStickHeight[1],
      );
      const stickGeo = new BoxGeometry(width, height, 0.25);

      for (let side = -1; side <= 1; side += 2) {
        const stick = Hyperspeed.createMovingMesh(
          stickGeo,
          stickMaterial,
          MathUtils.randFloat(this.options.movingAwaySpeed[0], this.options.movingAwaySpeed[1]),
          30,
          -this.options.length,
        );
        stick.position.set(
          side * roadOffset,
          -0.1,
          -10 - i * (this.options.length / this.options.totalSideLightSticks),
        );
        this.movingMeshes.push(stick);
        this.scene.add(stick);
      }
    }
  }

  private buildCarLights() {
    const pairCount = Math.max(10, this.options.lightPairsPerRoadWay);
    const laneGap = this.options.roadWidth / this.options.lanesPerRoad;
    const roadOffset = this.options.roadWidth / 2 + this.options.islandWidth / 2;

    for (let side = -1; side <= 1; side += 2) {
      const palette = side < 0 ? this.options.colors.leftCars : this.options.colors.rightCars;
      const speedRange = side < 0 ? this.options.movingAwaySpeed : this.options.movingCloserSpeed;

      for (let i = 0; i < pairCount; i += 1) {
        const radius = MathUtils.randFloat(
          this.options.carLightsRadius[0],
          this.options.carLightsRadius[1],
        );
        const length = MathUtils.randFloat(
          this.options.carLightsLength[0],
          this.options.carLightsLength[1],
        );
        const geometry = new BoxGeometry(radius, radius, length);

        const laneIndex = Math.floor(Math.random() * this.options.lanesPerRoad);
        const laneCenter = -this.options.roadWidth / 2 + laneGap * laneIndex + laneGap * 0.5;
        const shiftX = MathUtils.randFloat(
          this.options.carShiftX[0],
          this.options.carShiftX[1],
        ) * 0.2;

        const material = new MeshBasicMaterial({
          color: palette[Math.floor(Math.random() * palette.length)],
          transparent: true,
          opacity: 0.9,
          blending: AdditiveBlending,
        });

        const light = Hyperspeed.createMovingMesh(
          geometry,
          material,
          MathUtils.randFloat(Math.min(...speedRange), Math.max(...speedRange)),
          45,
          -this.options.length,
        );
        light.position.set(
          side * roadOffset + laneCenter + shiftX,
          -0.25,
          -Math.random() * this.options.length,
        );

        this.movingMeshes.push(light);
        this.scene.add(light);
      }
    }
  }

  private applyDistortion(elapsed: number) {
    if (this.options.distortion === 'turbulentDistortion') {
      this.camera.position.x = Math.sin(elapsed * 0.65) * 0.22;
      this.camera.position.y = 5.35 + Math.sin(elapsed * 0.9) * 0.16;
      this.camera.lookAt(0, 0.1, -22);
      return;
    }

    if (this.options.distortion === 'mountainDistortion') {
      this.camera.position.x = Math.sin(elapsed * 0.35) * 0.45;
      this.camera.position.y = 5.2 + Math.cos(elapsed * 0.35) * 0.12;
      this.camera.lookAt(0, 0, -26);
      return;
    }

    if (this.options.distortion === 'xyDistortion') {
      this.camera.position.x = Math.sin(elapsed * 0.5) * 0.3;
      this.camera.position.y = 5.25 + Math.sin(elapsed * 1.1) * 0.12;
      this.camera.lookAt(Math.cos(elapsed * 0.35) * 0.6, 0, -28);
      return;
    }

    if (this.options.distortion === 'LongRaceDistortion') {
      this.camera.position.x = Math.sin(elapsed * 0.18) * 0.26;
      this.camera.position.y = 5.45;
      this.camera.lookAt(0, -0.1, -34);
      return;
    }

    if (this.options.distortion === 'deepDistortion') {
      this.camera.position.x = Math.sin(elapsed * 0.42) * 0.18;
      this.camera.position.y = 5.1 + Math.abs(Math.sin(elapsed * 0.33)) * 0.28;
      this.camera.lookAt(0, -0.25, -36);
      return;
    }

    this.camera.lookAt(0, 0, -22);
  }

  private animate = () => {
    const delta = this.clock.getDelta();
    const elapsed = this.clock.elapsedTime;

    for (let i = 0; i < this.movingMeshes.length; i += 1) {
      const movingMesh = this.movingMeshes[i];
      movingMesh.position.z += movingMesh.userData.speed * delta;

      if (movingMesh.position.z > movingMesh.userData.loopStart) {
        movingMesh.position.z = movingMesh.userData.loopEnd;
      }

      if (movingMesh.position.z < movingMesh.userData.loopEnd) {
        movingMesh.position.z = movingMesh.userData.loopStart;
      }
    }

    this.applyDistortion(elapsed);
    this.renderer.render(this.scene, this.camera);
    this.rafId = window.requestAnimationFrame(this.animate);
  };

  dispose() {
    window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);

    this.scene.traverse((object) => {
      const mesh = object as Mesh;

      if (mesh.geometry) {
        mesh.geometry.dispose();
      }

      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((material) => material.dispose());
      } else if (mesh.material) {
        mesh.material.dispose();
      }
    });

    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.parent) {
      this.parent.removeChild(this.renderer.domElement);
    }
  }
}
