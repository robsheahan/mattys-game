import Phaser from 'phaser';
import { GAME, WATER, TOKEN, SCORE, COLORS, LEVELS } from '../constants';
import { loadSave, writeSave, SaveData, getEquippedWeapon } from '../save';
import { Player } from '../entities/Player';
import { WaterProjectile } from '../entities/WaterProjectile';
import { FireSprite } from '../entities/FireSprite';
import { FireToken } from '../entities/FireToken';
import { FireSpawner } from '../managers/FireSpawner';
import { ComboManager } from '../managers/ComboManager';
import { EvolutionManager } from '../managers/EvolutionManager';
import { JuiceManager } from '../managers/JuiceManager';
import { ScoreDisplay } from '../ui/ScoreDisplay';
import { EvolutionBar } from '../ui/EvolutionBar';
import { SoundManager } from '../audio/SoundManager';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private waterGroup!: Phaser.Physics.Arcade.Group;
  private fireSpawner!: FireSpawner;
  private comboManager!: ComboManager;
  private evolutionManager!: EvolutionManager;
  private juiceManager!: JuiceManager;
  private scoreDisplay!: ScoreDisplay;
  private evolutionBar!: EvolutionBar;
  private soundManager!: SoundManager;

  private score: number = 0;
  private lastFireTime: number = 0;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private prevCombo: number = 0;
  private save!: SaveData;
  private kills: number = 0;
  private currentLevel: number = 1;
  private levelText!: Phaser.GameObjects.Text;

  // Ground fire state
  private groundFireActive: boolean = false;
  private groundFireStartTime: number = 0;
  private groundFireGraphics!: Phaser.GameObjects.Graphics;
  private gameOver: boolean = false;
  private countdownText!: Phaser.GameObjects.Text;
  private firesLeftText!: Phaser.GameObjects.Text;
  private readonly GROUND_FIRE_COUNTDOWN = 5000; // 5 seconds to clear remaining fires
  private groundHits: number = 0;
  private readonly MAX_GROUND_HITS = 3;
  private livesDisplay!: Phaser.GameObjects.Text;

  constructor() {
    super('Game');
  }

  create() {
    // Load save
    this.save = loadSave();

    // Background
    this.drawBackground();

    // Steam particle emitter (created once, emits on demand)
    this.steamEmitter = this.add.particles(0, 0, 'steam', {
      speed: { min: 30, max: 80 },
      angle: { min: 220, max: 320 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 500,
      gravityY: -50,
      emitting: false,
    });
    this.steamEmitter.setDepth(50);

    // Player (use equipped weapon texture)
    const weapon = getEquippedWeapon(this.save);
    this.player = new Player(this, weapon.texture);

    // Water projectile group
    this.waterGroup = this.physics.add.group({
      runChildUpdate: true,
    });

    // Fire spawner (fires scale with weapon tier)
    this.fireSpawner = new FireSpawner(this, weapon.fireSpeedMult);

    // Managers
    this.comboManager = new ComboManager(this);
    this.evolutionManager = new EvolutionManager();
    this.juiceManager = new JuiceManager(this);
    this.soundManager = new SoundManager();

    // UI
    this.scoreDisplay = new ScoreDisplay(this);
    this.evolutionBar = new EvolutionBar(this);

    // Home button (top-left arrow)
    const homeBtn = this.add.text(16, 12, '← Home', {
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
    this.kills = 0;
    this.currentLevel = 1;
    this.levelText = this.add.text(GAME.WIDTH / 2, 14, 'Level 1', {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff8800',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

    // Lives display (top right, below evolution bar)
    this.groundHits = 0;
    this.livesDisplay = this.add.text(GAME.WIDTH - 16, 52, '❤❤❤', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#ff4444',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    // Ground fire overlay (drawn on top of ground)
    this.groundFireGraphics = this.add.graphics().setDepth(10);
    this.groundFireActive = false;
    this.gameOver = false;

    // Countdown + fires remaining UI (hidden until ground fire)
    this.countdownText = this.add.text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 120, '', {
      fontSize: '48px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff3300',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(200).setAlpha(0);

    this.firesLeftText = this.add.text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 70, '', {
      fontSize: '22px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffcc00',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(200).setAlpha(0);

    // Listen for fires hitting ground
    this.fireSpawner.group.getChildren().forEach(child => {
      (child as FireSprite).on('hit-ground', (x: number) => this.onFireHitGround(x));
    });
    this.fireSpawner.group.on('add', (_group: any, child: Phaser.GameObjects.GameObject) => {
      (child as FireSprite).on('hit-ground', (x: number) => this.onFireHitGround(x));
    });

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
      this.soundManager['getContext'](); // ensure audio context started on user gesture
    });
  }

  update(time: number, delta: number) {
    if (this.gameOver) return;

    this.player.update();

    // Shooting — hold to fire
    if (this.input.activePointer.isDown) {
      this.shoot(time);
    }

    // Combo decay check
    const prevCombo = this.prevCombo;
    this.comboManager.update();
    if (prevCombo > 1 && this.comboManager.combo === 0) {
      this.soundManager.playComboBreak();
    }
    this.prevCombo = this.comboManager.combo;

    // Ground fire countdown
    if (this.groundFireActive) {
      this.drawGroundFire(time);

      const elapsed = time - this.groundFireStartTime;
      const remaining = Math.max(0, Math.ceil((this.GROUND_FIRE_COUNTDOWN - elapsed) / 1000));
      const firesLeft = this.fireSpawner.group.getLength();

      // Update countdown UI
      this.countdownText.setText(`${remaining}`);
      this.firesLeftText.setText(`${firesLeft} fire${firesLeft !== 1 ? 's' : ''} left!`);

      // Pulse the countdown when low
      if (remaining <= 2) {
        this.countdownText.setColor('#ff0000');
      }

      // Win condition: cleared all fires in time!
      if (firesLeft === 0) {
        this.groundFireActive = false;
        this.countdownText.setAlpha(0);
        this.firesLeftText.setAlpha(0);
        this.groundFireGraphics.clear();
        this.juiceManager.floatText(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 60, 'SAVED!', '#44ff44', 40);
        this.cameras.main.flash(300, 100, 255, 100);
        // Restart spawning at current level
        this.fireSpawner = new FireSpawner(this, getEquippedWeapon(this.save).fireSpeedMult);
        this.fireSpawner.setLevel(this.currentLevel);
        this.fireSpawner.group.on('add', (_group: any, child: Phaser.GameObjects.GameObject) => {
          (child as FireSprite).on('hit-ground', (x: number) => this.onFireHitGround(x));
        });
      }

      // Lose condition: time ran out
      if (elapsed >= this.GROUND_FIRE_COUNTDOWN && firesLeft > 0) {
        this.triggerGameOver();
      }
    }

    // Update UI
    this.scoreDisplay.updateScore(this.score);
    this.scoreDisplay.updateCombo(this.comboManager.combo);
    this.scoreDisplay.updateTokens(this.evolutionManager.tokens);
    this.evolutionBar.update(this.evolutionManager.tokens, this.evolutionManager.getProgress());
    this.levelText.setText(`Level ${this.currentLevel}`);
  }

  private shoot(time: number) {
    const weapon = getEquippedWeapon(this.save);
    const fireRate = WATER.FIRE_RATE * weapon.fireRateMult;
    if (time - this.lastFireTime < fireRate) return;
    this.lastFireTime = time;

    const px = this.player.sprite.x + 26;
    const py = this.player.sprite.y - 5;
    const tex = weapon.waterTexture;
    const speed = WATER.SPEED * weapon.speedMult;

    // Fire spread pattern
    const count = weapon.spreadCount;
    const halfSpread = (count - 1) / 2 * weapon.spreadAngle;

    for (let i = 0; i < count; i++) {
      const angleOffset = -halfSpread + i * weapon.spreadAngle;
      const angle = this.player.aimAngle + angleOffset;
      // Slightly vary speed for outer shots
      const shotSpeed = i === Math.floor(count / 2) ? speed : speed * 0.95;

      const water = new WaterProjectile(this, px, py, angle, tex, shotSpeed);
      this.waterGroup.add(water, true);
      water.launch(angle, shotSpeed);
    }

    this.soundManager.playShoot();
    this.juiceManager.squashStretch(this.player.sprite);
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

    const isCrit = Math.random() < TOKEN.CRIT_CHANCE;

    // Sizzle out the ember (grey shrink animation)
    const pos = fire.sizzleOut();
    const fireX = pos.x;
    const fireY = pos.y;

    // Steam burst at hit location
    this.steamEmitter.emitParticleAt(fireX, fireY, isCrit ? 15 : 8);

    // Track kills and advance levels
    this.kills++;
    const newLevel = Math.min(LEVELS.TOTAL, Math.floor(this.kills / LEVELS.KILLS_PER_LEVEL) + 1);
    if (newLevel > this.currentLevel) {
      this.currentLevel = newLevel;
      this.fireSpawner.setLevel(newLevel);
      this.levelText.setText(`Level ${newLevel}`);
      // Level up flash
      this.juiceManager.floatText(GAME.WIDTH / 2, GAME.HEIGHT / 2, `LEVEL ${newLevel}`, '#ffaa00', 36);
      this.cameras.main.flash(150, 255, 170, 0);
    }

    // Combo
    this.comboManager.registerHit();
    const multiplier = this.comboManager.getMultiplier();

    // Score
    const points = Math.floor(SCORE.BASE_PER_KILL * multiplier * (isCrit ? 3 : 1));
    this.score += points;

    // Float score text
    const color = isCrit ? '#ff4444' : '#ffffff';
    const size = isCrit ? 28 : 20;
    const label = isCrit ? `CRIT! +${points}` : `+${points}`;
    this.juiceManager.floatText(fireX, fireY - 20, label, color, size);

    // Combo text
    if (this.comboManager.combo > 1) {
      this.juiceManager.floatText(
        fireX, fireY - 45,
        `x${this.comboManager.combo}`,
        '#ff8800', 16
      );
    }

    // Spawn tokens
    const tokenCount = isCrit ? TOKEN.CRIT_MULTIPLIER : TOKEN.BASE_COUNT;
    for (let i = 0; i < tokenCount; i++) {
      const token = new FireToken(this, fireX, fireY);
      token.on('collected', () => {
        this.evolutionManager.addTokens(1);
        this.save.tokens++;
        writeSave(this.save);
        this.soundManager.playTokenCollect();
      });
    }

    // Juice
    if (isCrit) {
      this.juiceManager.critShake();
      this.juiceManager.whiteFlash();
      this.soundManager.playCritHit();
    } else {
      this.juiceManager.screenShake();
      this.soundManager.playHit();
    }
  }

  private onFireHitGround(x: number) {
    if (this.gameOver) return;

    this.groundHits++;

    // Update lives display
    const livesLeft = this.MAX_GROUND_HITS - this.groundHits;
    const hearts = '❤'.repeat(Math.max(0, livesLeft));
    const lost = '🖤'.repeat(this.groundHits);
    this.livesDisplay.setText(lost + hearts);

    // Screen shake + warning
    this.juiceManager.screenShake(4 + this.groundHits * 3, 150);

    // Small ground fire burst at impact point
    this.spawnSmallGroundFire(x);

    if (this.groundHits < this.MAX_GROUND_HITS) {
      // Warning — not dead yet
      const warningText = livesLeft === 1 ? 'LAST CHANCE!' : `${livesLeft} lives left!`;
      const warningColor = livesLeft === 1 ? '#ff0000' : '#ff6600';
      this.juiceManager.floatText(GAME.WIDTH / 2, GAME.GROUND_Y - 50, warningText, warningColor, 24);
      this.cameras.main.flash(100, 255, 50, 0);
    } else {
      // Third hit — game over! Full grass fire
      this.groundFireActive = true;
      this.groundFireStartTime = this.time.now;

      this.fireSpawner.destroy();

      this.juiceManager.critShake();
      this.cameras.main.flash(200, 255, 100, 0);

      this.juiceManager.floatText(
        GAME.WIDTH / 2, GAME.GROUND_Y - 80,
        'THE GRASS IS ON FIRE!', '#ff3300', 32
      );

      this.countdownText.setAlpha(1);
      this.firesLeftText.setAlpha(1);

      this.tweens.add({
        targets: this.countdownText,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 500,
        yoyo: true,
        repeat: -1,
      });

      this.spawnFullGrassEruption();
    }
  }

  private spawnSmallGroundFire(originX: number) {
    const groundY = GAME.GROUND_Y;

    for (let i = 0; i < 6; i++) {
      const fireImg = this.add.image(
        originX + Phaser.Math.Between(-25, 25),
        groundY,
        'fire'
      ).setScale(1 + Math.random() * 1.2).setDepth(11).setAlpha(0);

      this.tweens.add({
        targets: fireImg,
        alpha: { from: 0, to: 0.8 },
        y: groundY - 10 - Math.random() * 30,
        duration: 300,
        delay: i * 30,
        ease: 'Power2',
      });

      // Flicker then fade out
      this.tweens.add({
        targets: fireImg,
        scaleX: fireImg.scaleX * 1.2,
        scaleY: fireImg.scaleY * 0.8,
        duration: 150,
        yoyo: true,
        repeat: 5,
        delay: 300 + i * 30,
        onComplete: () => {
          this.tweens.add({
            targets: fireImg,
            alpha: 0,
            duration: 500,
            onComplete: () => fireImg.destroy(),
          });
        },
      });
    }
  }

  private spawnFullGrassEruption() {
    const groundY = GAME.GROUND_Y;

    // Wall of big fire images across the entire grass strip
    for (let i = 0; i < 40; i++) {
      const fx = (i / 40) * GAME.WIDTH + Phaser.Math.Between(-10, 10);
      const fireImg = this.add.image(fx, groundY, 'fire')
        .setScale(1.5 + Math.random() * 2)
        .setDepth(11)
        .setAlpha(0);

      // Erupt upward
      this.tweens.add({
        targets: fireImg,
        alpha: { from: 0, to: 0.9 },
        y: groundY - 15 - Math.random() * 55,
        duration: 200 + Math.random() * 300,
        delay: i * 20,
        ease: 'Power2',
      });

      // Flicker
      this.tweens.add({
        targets: fireImg,
        scaleX: fireImg.scaleX * (1.1 + Math.random() * 0.2),
        scaleY: fireImg.scaleY * (0.8 + Math.random() * 0.1),
        duration: 120 + Math.random() * 180,
        yoyo: true,
        repeat: -1,
        delay: 300 + i * 20,
      });
    }

    // Second wave — even bigger fires a moment later
    this.time.delayedCall(400, () => {
      for (let i = 0; i < 20; i++) {
        const fx = Math.random() * GAME.WIDTH;
        const fireImg = this.add.image(fx, groundY, 'fire')
          .setScale(2 + Math.random() * 2.5)
          .setDepth(11)
          .setAlpha(0);

        this.tweens.add({
          targets: fireImg,
          alpha: 0.85,
          y: groundY - 30 - Math.random() * 70,
          duration: 300 + Math.random() * 300,
          delay: i * 30,
          ease: 'Power2',
        });

        this.tweens.add({
          targets: fireImg,
          scaleX: fireImg.scaleX * 1.15,
          scaleY: fireImg.scaleY * 0.85,
          duration: 140 + Math.random() * 160,
          yoyo: true,
          repeat: -1,
          delay: 500 + i * 30,
        });
      }
    });
  }

  private drawGroundFire(time: number) {
    const g = this.groundFireGraphics;
    g.clear();

    const groundY = GAME.GROUND_Y;
    const groundH = GAME.GROUND_HEIGHT;
    const elapsed = time - this.groundFireStartTime;
    // Intensity ramps up over the first second then stays full
    const intensity = Math.min(1, elapsed / 1000);

    // Charred ground (full width)
    g.fillStyle(0x1a0a00, 0.9 * intensity);
    g.fillRect(0, groundY, GAME.WIDTH, groundH);

    // Glowing embers
    g.fillStyle(0xff3300, 0.3 * intensity);
    g.fillRect(0, groundY, GAME.WIDTH, groundH);

    // Tall flame wall across the entire ground
    const flameSpacing = 6;
    const flameCount = Math.floor(GAME.WIDTH / flameSpacing);
    for (let i = 0; i < flameCount; i++) {
      const fx = (i / flameCount) * GAME.WIDTH;
      const flicker = Math.sin(time * 0.01 + i * 1.7) * 5;
      const flameH = (40 + Math.sin(time * 0.014 + i * 0.9) * 12) * intensity;

      // Outer flame (red-orange)
      g.fillStyle(0xff4400, 0.7 + Math.sin(time * 0.012 + i) * 0.2);
      g.fillTriangle(fx - 3, groundY, fx + flicker, groundY - flameH, fx + 8, groundY);

      // Mid flame (orange)
      g.fillStyle(0xff7700, 0.6 + Math.sin(time * 0.016 + i * 0.6) * 0.2);
      g.fillTriangle(fx, groundY, fx + flicker * 0.7, groundY - flameH * 0.7, fx + 6, groundY);

      // Inner flame (yellow)
      g.fillStyle(0xffcc00, 0.5 + Math.sin(time * 0.02 + i * 0.4) * 0.2);
      g.fillTriangle(fx + 1, groundY, fx + flicker * 0.3, groundY - flameH * 0.45, fx + 5, groundY);

      // White-hot core
      if (i % 3 === 0) {
        g.fillStyle(0xffffff, 0.25 + Math.sin(time * 0.025 + i) * 0.15);
        g.fillTriangle(fx + 2, groundY, fx + flicker * 0.2, groundY - flameH * 0.25, fx + 4, groundY);
      }
    }

    // Smoke
    const smokeAlpha = 0.15 * intensity;
    for (let i = 0; i < 20; i++) {
      const sx = Math.random() * GAME.WIDTH;
      const sy = groundY - 40 - Math.random() * 50;
      const sr = 5 + Math.random() * 10;
      g.fillStyle(0x333333, smokeAlpha * (0.4 + Math.random() * 0.6));
      g.fillCircle(sx, sy + Math.sin(time * 0.002 + i * 0.7) * 5, sr);
    }

    // Heat haze
    g.fillStyle(0xff4400, 0.04 * intensity);
    g.fillRect(0, groundY - 80, GAME.WIDTH, 80);

    // Countdown timer bar at bottom
    const timeLeft = Math.max(0, 1 - (elapsed / this.GROUND_FIRE_COUNTDOWN));
    const barW = 300;
    const barH = 12;
    const barX = GAME.WIDTH / 2 - barW / 2;
    const barY = GAME.HEIGHT - 18;
    g.fillStyle(0x333333, 0.8);
    g.fillRoundedRect(barX - 2, barY - 2, barW + 4, barH + 4, 6);
    // Bar goes from green → orange → red as time runs out
    const red = Math.floor(255 * (1 - timeLeft));
    const green = Math.floor(255 * timeLeft);
    g.fillStyle(Phaser.Display.Color.GetColor(red, green, 0));
    g.fillRoundedRect(barX, barY, barW * timeLeft, barH, 4);
    g.lineStyle(1, 0xff4400, 0.6);
    g.strokeRoundedRect(barX - 2, barY - 2, barW + 4, barH + 4, 6);
  }

  private triggerGameOver() {
    if (this.gameOver) return;
    this.gameOver = true;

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

    // Score summary
    const summaryText = this.add.text(cx, cy + 60, `Score: ${Math.floor(this.score)}  •  Tokens: ${this.evolutionManager.tokens}`, {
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

    const subText = this.add.text(cx, cy + 95, 'The grass burned down!', {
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

    // A few grass tufts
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
