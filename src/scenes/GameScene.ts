import Phaser from 'phaser';
import { GAME, WATER, COLORS, LEVELS, FIREHOSE, TEX_SCALE } from '../constants';
import { loadSave, writeSave } from '../save';
import { Player } from '../entities/Player';
import { WaterProjectile } from '../entities/WaterProjectile';
import { FireSprite } from '../entities/FireSprite';
import { FireSpawner } from '../managers/FireSpawner';
import { JuiceManager } from '../managers/JuiceManager';
import { SoundManager } from '../audio/SoundManager';

interface HouseInfo {
  x: number; hw: number; hh: number; roofH: number;
  wall: number; roof: number; trim: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private waterGroup!: Phaser.Physics.Arcade.Group;
  private fireSpawner!: FireSpawner;
  private juiceManager!: JuiceManager;
  private soundManager!: SoundManager;

  private lastFireTime: number = 0;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private currentLevel: number = 0;  // 0-based index into LEVELS
  private levelText!: Phaser.GameObjects.Text;


  // Lives state
  private gameOver: boolean = false;
  private groundHits: number = 0;
  private readonly MAX_GROUND_HITS = 3;
  private livesDisplay!: Phaser.GameObjects.Text;

  // Level transition state
  private levelTransitioning: boolean = false;

  // Click-to-fire state (must release and click again to fire)
  private pointerWasDown: boolean = false;

  // House positions for fire targeting
  private houses: HouseInfo[] = [];

  constructor() {
    super('Game');
  }

  create() {
    // Background
    this.drawBackground();

    // Steam particle emitter (created once, emits on demand)
    const ps = 1 / TEX_SCALE;
    this.steamEmitter = this.add.particles(0, 0, 'steam', {
      speed: { min: 30, max: 80 },
      angle: { min: 220, max: 320 },
      scale: { start: ps, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 500,
      gravityY: -50,
      emitting: false,
    });
    this.steamEmitter.setDepth(50);

    // Player (always fireman with hose)
    this.player = new Player(this, FIREHOSE.PLAYER_TEXTURE);

    // Water projectile group
    this.waterGroup = this.physics.add.group({
      runChildUpdate: true,
    });

    // Start at level 1 (index 0)
    this.currentLevel = 0;
    this.fireSpawner = new FireSpawner(this, this.currentLevel, (x) => this.onFireHitGround(x));

    // Managers
    this.juiceManager = new JuiceManager(this);
    this.soundManager = new SoundManager();

    // Home button (top-left arrow)
    const homeBtn = this.add.text(16, 12, '\u2190 Home', {
      fontSize: '16px',
      fontFamily: 'Arial Black, Arial',
      color: '#aaaaaa',
      stroke: '#000',
      strokeThickness: 3,
    }).setScrollFactor(0).setDepth(200).setInteractive({ useHandCursor: true });

    homeBtn.on('pointerover', () => homeBtn.setColor('#ffffff'));
    homeBtn.on('pointerout', () => homeBtn.setColor('#aaaaaa'));
    homeBtn.on('pointerdown', () => {
      this.scene.start('Preload');
    });

    // Level display (top center)
    this.levelText = this.add.text(GAME.WIDTH / 2, 14, 'Level 1', {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff8800',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

    // Lives display (top right) — house icons
    this.groundHits = 0;
    this.livesDisplay = this.add.text(GAME.WIDTH - 16, 16, '\uD83C\uDFE0\uD83C\uDFE0\uD83C\uDFE0', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.gameOver = false;
    this.levelTransitioning = false;

    // Collisions: water vs fire
    this.physics.add.overlap(
      this.waterGroup,
      this.fireSpawner.group,
      this.onWaterHitFire as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    // Shooting input
    this.input.on('pointerdown', () => {
      this.soundManager.getContext(); // ensure audio context started on user gesture
    });

    // Show "Level 1" intro
    this.showLevelIntro();
  }

  update(time: number, _delta: number) {
    if (this.gameOver) return;

    this.player.update();

    // Shooting — one click/press = one burst (must release and press again)
    const pointerDown = this.input.activePointer.isDown;
    const spaceDown = this.input.keyboard!.addKey('SPACE').isDown;
    const fireDown = pointerDown || spaceDown;
    if (fireDown && !this.pointerWasDown && !this.levelTransitioning) {
      this.shoot(time);
    }
    this.pointerWasDown = fireDown;

    // Check level completion
    if (!this.levelTransitioning && this.fireSpawner.levelComplete) {
      this.onLevelComplete();
    }

    // Update UI
    this.levelText.setText(`Level ${this.currentLevel + 1}`);

  }

  private showLevelIntro() {
    this.juiceManager.floatText(
      GAME.WIDTH / 2, GAME.HEIGHT / 2 - 40,
      `Level ${this.currentLevel + 1}`,
      '#ffaa00', 42
    );
    this.cameras.main.flash(150, 255, 170, 0);
  }

  private onLevelComplete() {
    this.levelTransitioning = true;

    // Save progress
    const save = loadSave();
    const levelNum = this.currentLevel + 1;
    if (levelNum > save.highestLevel) save.highestLevel = levelNum;
    writeSave(save);

    // Check if game is won (beat level 10)
    if (this.currentLevel >= LEVELS.length - 1) {
      this.triggerWin();
      return;
    }

    // Show level complete message
    this.juiceManager.floatText(
      GAME.WIDTH / 2, GAME.HEIGHT / 2 - 60,
      `Level ${this.currentLevel + 1} Complete!`,
      '#44ff44', 36
    );
    this.cameras.main.flash(200, 100, 255, 100);

    // Brief pause then start next level
    this.time.delayedCall(1500, () => {
      this.currentLevel++;
      this.fireSpawner.destroy();
      this.fireSpawner = new FireSpawner(this, this.currentLevel, (x) => this.onFireHitGround(x));
      this.rebindCollision();
      this.levelTransitioning = false;
      this.showLevelIntro();
    });
  }

  private triggerWin() {
    this.gameOver = true;
    this.fireSpawner.destroy();

    // Save progress
    const save = loadSave();
    save.highestLevel = LEVELS.length;
    writeSave(save);

    const cx = GAME.WIDTH / 2;
    const cy = GAME.HEIGHT / 2 - 40;

    const overlay = this.add.graphics().setDepth(300);
    overlay.fillStyle(0x000000, 0);
    overlay.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    this.tweens.add({
      targets: overlay,
      alpha: 0.6,
      duration: 1000,
    });

    const winText = this.add.text(cx, cy, 'YOU WIN!', {
      fontSize: '56px',
      fontFamily: 'Arial Black, Arial',
      color: '#44ff44',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5).setDepth(301).setAlpha(0).setScale(0.5);

    this.tweens.add({
      targets: winText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 600,
      ease: 'Back.easeOut',
      delay: 300,
    });

    const subText = this.add.text(cx, cy + 60, 'All 10 levels cleared!', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#88ff88',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(301).setAlpha(0);

    this.tweens.add({
      targets: subText,
      alpha: 1,
      duration: 400,
      delay: 800,
    });

    // Celebratory camera effects
    this.cameras.main.flash(400, 100, 255, 100);

    // Return to home after delay
    this.time.delayedCall(4500, () => {
      this.cameras.main.fade(500, 0, 0, 0, false, (_cam: any, progress: number) => {
        if (progress >= 1) this.scene.start('Preload');
      });
    });
  }

  private rebindCollision() {
    this.physics.add.overlap(
      this.waterGroup,
      this.fireSpawner.group,
      this.onWaterHitFire as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
  }

  private shoot(time: number) {
    if (time - this.lastFireTime < WATER.FIRE_RATE) return;
    this.lastFireTime = time;

    const px = this.player.nozzleX;
    const py = this.player.nozzleY;
    const speed = WATER.SPEED * FIREHOSE.SPEED_MULT;

    // Fire spread pattern (3-way)
    const count = FIREHOSE.SPREAD_COUNT;
    const halfSpread = (count - 1) / 2 * FIREHOSE.SPREAD_ANGLE;

    for (let i = 0; i < count; i++) {
      const angleOffset = -halfSpread + i * FIREHOSE.SPREAD_ANGLE;
      const angle = this.player.aimAngle + angleOffset;
      // Slightly vary speed for outer shots
      const shotSpeed = i === Math.floor(count / 2) ? speed : speed * 0.95;

      const water = new WaterProjectile(this, px, py, angle, FIREHOSE.WATER_TEXTURE, shotSpeed);
      this.waterGroup.add(water, true);
      water.launch(angle, shotSpeed);
    }

    this.soundManager.playShoot();
    this.juiceManager.squashStretch(this.player.sprite, 1 / TEX_SCALE);
  }

  private onWaterHitFire(
    waterObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
    fireObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
  ) {
    const water = waterObj as WaterProjectile;
    const fire = fireObj as FireSprite;

    if (!water.active || !fire.active) return;
    if (fire.body && !fire.body.enable) return; // already sizzling out

    water.destroy();

    // Sizzle out the ember (grey shrink animation)
    const pos = fire.sizzleOut();
    const fireX = pos.x;
    const fireY = pos.y;

    // Steam burst at hit location + sizzle sound
    this.steamEmitter.emitParticleAt(fireX, fireY, 8);
    this.soundManager.playSizzle();

    // Register kill with spawner
    this.fireSpawner.registerKill();

    // Juice
    this.juiceManager.screenShake();
    this.soundManager.playHit();
  }

  private onFireHitGround(x: number) {
    if (this.gameOver) return;

    this.groundHits++;

    // Update lives display — house icons
    const livesLeft = this.MAX_GROUND_HITS - this.groundHits;
    const standing = '\uD83C\uDFE0'.repeat(Math.max(0, livesLeft));
    const burning = '\uD83D\uDD25'.repeat(this.groundHits);
    this.livesDisplay.setText(burning + standing);

    // Screen shake + warning
    this.juiceManager.screenShake(4 + this.groundHits * 3, 150);

    // House catches fire at impact point
    this.spawnSmallGroundFire(x);
    this.soundManager.playSiren();
    this.juiceManager.floatText(x, GAME.GROUND_Y - 60, 'HOUSE ON FIRE!', '#ff4400', 20);

    if (this.groundHits < this.MAX_GROUND_HITS) {
      const warningText = livesLeft === 1 ? 'LAST HOUSE!' : `${livesLeft} houses left!`;
      const warningColor = livesLeft === 1 ? '#ff0000' : '#ff6600';
      this.juiceManager.floatText(GAME.WIDTH / 2, GAME.GROUND_Y - 90, warningText, warningColor, 24);
      this.cameras.main.flash(100, 255, 50, 0);
    } else {
      // All 3 houses burned — game over
      this.triggerGameOver();
    }
  }

  private spawnSmallGroundFire(originX: number) {
    // Find the nearest house to the ember impact
    let nearestHouse = this.houses[0];
    let nearestDist = Infinity;
    for (const h of this.houses) {
      const dist = Math.abs(h.x - originX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestHouse = h;
      }
    }

    const houseX = nearestHouse.x;
    const baseY = GAME.GROUND_Y;
    const spreadX = nearestHouse.hw * 0.6;

    // Create 8 persistent fire images engulfing the house
    for (let i = 0; i < 8; i++) {
      const fx = houseX + Phaser.Math.Between(-spreadX, spreadX);
      const fy = baseY - Phaser.Math.Between(5, nearestHouse.hh + nearestHouse.roofH - 5);
      const scale = (0.8 + Math.random() * 1.5) / TEX_SCALE;

      const fireImg = this.add.image(fx, fy, 'fire')
        .setScale(scale).setDepth(11).setAlpha(0);

      // Fade in
      this.tweens.add({
        targets: fireImg,
        alpha: { from: 0, to: 0.7 + Math.random() * 0.3 },
        duration: 200 + i * 40,
        ease: 'Power2',
      });

      // Permanent flickering — never fades out
      this.tweens.add({
        targets: fireImg,
        scaleX: scale * (0.85 + Math.random() * 0.3),
        scaleY: scale * (0.7 + Math.random() * 0.3),
        y: fy - 3 - Math.random() * 6,
        duration: 150 + Math.random() * 200,
        yoyo: true,
        repeat: -1,
        delay: 200 + i * 40,
      });
    }
  }

  private triggerGameOver() {
    if (this.gameOver) return;
    this.gameOver = true;

    // Save progress
    const save = loadSave();
    const levelNum = this.currentLevel + 1;
    if (levelNum > save.highestLevel) save.highestLevel = levelNum;
    writeSave(save);

    // Stop spawning
    this.fireSpawner.destroy();

    // Big shake
    this.cameras.main.shake(500, 0.015);

    // Game Over text
    const cx = GAME.WIDTH / 2;
    const cy = GAME.HEIGHT / 2 - 40;

    const overlay = this.add.graphics().setDepth(300);
    overlay.fillStyle(0x000000, 0);
    overlay.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Fade in dark overlay
    this.tweens.add({
      targets: overlay,
      alpha: 0.6,
      duration: 1000,
    });

    const goText = this.add.text(cx, cy, 'GAME OVER', {
      fontSize: '52px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff3300',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5).setDepth(301).setAlpha(0).setScale(0.5);

    this.tweens.add({
      targets: goText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 600,
      ease: 'Back.easeOut',
      delay: 300,
    });

    const summaryText = this.add.text(cx, cy + 60, `Reached Level ${this.currentLevel + 1}`, {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ffcc00',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(301).setAlpha(0);

    this.tweens.add({
      targets: summaryText,
      alpha: 1,
      duration: 400,
      delay: 800,
    });

    const subText = this.add.text(cx, cy + 95, 'All houses burned down!', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ff8866',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(301).setAlpha(0);

    this.tweens.add({
      targets: subText,
      alpha: 0.8,
      duration: 400,
      delay: 1000,
    });

    // Return to home after delay
    this.time.delayedCall(3500, () => {
      this.cameras.main.fade(500, 0, 0, 0, false, (_cam: any, progress: number) => {
        if (progress >= 1) this.scene.start('Preload');
      });
    });
  }

  private drawBackground() {
    const bg = this.add.graphics();

    // Sky gradient
    bg.fillGradientStyle(COLORS.SKY_TOP, COLORS.SKY_TOP, COLORS.SKY_BOTTOM, COLORS.SKY_BOTTOM);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.GROUND_Y);

    // Ground
    bg.fillStyle(COLORS.GROUND);
    bg.fillRect(0, GAME.GROUND_Y, GAME.WIDTH, GAME.GROUND_HEIGHT);

    // Ground detail line
    bg.lineStyle(2, COLORS.GROUND_DARK);
    bg.beginPath();
    bg.moveTo(0, GAME.GROUND_Y);
    bg.lineTo(GAME.WIDTH, GAME.GROUND_Y);
    bg.strokePath();

    // Houses sitting on the ground — varied sizes and colors
    this.houses = [
      { x: 65,  hw: 35, hh: 30, roofH: 14, wall: 0x8b6f55, roof: 0x993333, trim: 0x5c4033 },  // small brown, red roof
      { x: 170, hw: 55, hh: 50, roofH: 22, wall: 0xc4a882, roof: 0x555588, trim: 0x8a7a60 },  // big tan, blue-grey roof
      { x: 310, hw: 38, hh: 32, roofH: 15, wall: 0x7799aa, roof: 0x884422, trim: 0x556677 },  // small blue, brown roof
      { x: 420, hw: 60, hh: 55, roofH: 24, wall: 0xddbb88, roof: 0x663333, trim: 0xaa9060 },  // large cream, dark red roof
      { x: 530, hw: 30, hh: 28, roofH: 12, wall: 0xaa8866, roof: 0x446644, trim: 0x775533 },  // tiny brown, green roof
      { x: 620, hw: 48, hh: 42, roofH: 18, wall: 0x99bbaa, roof: 0x994444, trim: 0x778888 },  // medium green, red roof
      { x: 730, hw: 42, hh: 38, roofH: 16, wall: 0xbb9977, roof: 0x555577, trim: 0x886644 },  // medium tan, purple roof
    ];
    const baseY = GAME.GROUND_Y;

    for (const h of this.houses) {
      // House body
      bg.fillStyle(h.wall);
      bg.fillRect(h.x - h.hw / 2, baseY - h.hh, h.hw, h.hh);

      // Trim
      bg.lineStyle(1, h.trim);
      bg.strokeRect(h.x - h.hw / 2, baseY - h.hh, h.hw, h.hh);

      // Roof (triangle)
      bg.fillStyle(h.roof);
      bg.fillTriangle(
        h.x - h.hw / 2 - 5, baseY - h.hh,
        h.x, baseY - h.hh - h.roofH,
        h.x + h.hw / 2 + 5, baseY - h.hh
      );
      // Roof outline
      const roofDark = Phaser.Display.Color.ValueToColor(h.roof).darken(30).color;
      bg.lineStyle(1, roofDark);
      bg.beginPath();
      bg.moveTo(h.x - h.hw / 2 - 5, baseY - h.hh);
      bg.lineTo(h.x, baseY - h.hh - h.roofH);
      bg.lineTo(h.x + h.hw / 2 + 5, baseY - h.hh);
      bg.strokePath();

      // Door
      bg.fillStyle(0x553322);
      const doorH = Math.min(16, h.hh - 4);
      bg.fillRoundedRect(h.x - 4, baseY - doorH, 8, doorH, { tl: 3, tr: 3, bl: 0, br: 0 });
      bg.fillStyle(0xccaa44);
      bg.fillCircle(h.x + 2, baseY - doorH / 2, 1);

      // Windows (only if house is wide enough)
      if (h.hw >= 35) {
        const winY = baseY - h.hh + 7;
        const winSize = h.hw >= 50 ? 8 : 6;
        bg.fillStyle(0xffffaa, 0.7);
        bg.fillRect(h.x - h.hw / 2 + 5, winY, winSize, winSize);
        bg.fillRect(h.x + h.hw / 2 - 5 - winSize, winY, winSize, winSize);
        bg.lineStyle(1, h.trim);
        bg.strokeRect(h.x - h.hw / 2 + 5, winY, winSize, winSize);
        bg.strokeRect(h.x + h.hw / 2 - 5 - winSize, winY, winSize, winSize);
        // Cross panes
        const lx = h.x - h.hw / 2 + 5;
        bg.beginPath();
        bg.moveTo(lx + winSize / 2, winY);
        bg.lineTo(lx + winSize / 2, winY + winSize);
        bg.moveTo(lx, winY + winSize / 2);
        bg.lineTo(lx + winSize, winY + winSize / 2);
        bg.strokePath();
      }

      // Chimney on larger houses
      if (h.hh >= 40) {
        const chimX = h.x + h.hw / 4;
        const chimTop = baseY - h.hh - h.roofH + 4;
        bg.fillStyle(0x664444);
        bg.fillRect(chimX - 3, chimTop, 6, h.roofH - 2);
        bg.fillStyle(0x553333);
        bg.fillRect(chimX - 4, chimTop, 8, 2);
      }
    }

    // A few grass tufts between houses
    bg.lineStyle(1, 0x3a7a30);
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * GAME.WIDTH;
      const h = 4 + Math.random() * 6;
      bg.beginPath();
      bg.moveTo(x, GAME.GROUND_Y);
      bg.lineTo(x - 2, GAME.GROUND_Y - h);
      bg.strokePath();
      bg.beginPath();
      bg.moveTo(x, GAME.GROUND_Y);
      bg.lineTo(x + 2, GAME.GROUND_Y - h + 2);
      bg.strokePath();
    }

    // Stars
    bg.fillStyle(0xffffff, 0.5);
    for (let i = 0; i < 40; i++) {
      const sx = Math.random() * GAME.WIDTH;
      const sy = Math.random() * (GAME.GROUND_Y - 100);
      const sr = 0.5 + Math.random() * 1.5;
      bg.fillCircle(sx, sy, sr);
    }

    bg.setDepth(-1);
  }
}
