import Phaser from 'phaser';
import { GAME, COLORS, LEVELS, TEX_SCALE } from '../constants';
import { loadSave } from '../save';

export class PreloadScene extends Phaser.Scene {
  private fires: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Preload');
  }

  create() {
    const cx = GAME.WIDTH / 2;
    const cy = GAME.HEIGHT / 2;

    // Background gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(COLORS.SKY_TOP, COLORS.SKY_TOP, 0x0a0a1a, 0x0a0a1a);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Animated background fires falling slowly
    for (let i = 0; i < 18; i++) {
      const fx = Phaser.Math.Between(30, GAME.WIDTH - 30);
      const fy = Phaser.Math.Between(-40, GAME.HEIGHT + 40);
      const fire = this.add.image(fx, fy, 'fire')
        .setScale((0.6 + Math.random() * 1.2) / TEX_SCALE)
        .setAlpha(0.15 + Math.random() * 0.2);
      this.fires.push(fire);

      // Flicker
      this.tweens.add({
        targets: fire,
        scaleX: fire.scaleX * 1.15,
        scaleY: fire.scaleY * 0.85,
        duration: 250 + Math.random() * 300,
        yoyo: true,
        repeat: -1,
      });
    }


    // ── Title ──
    const title = this.add.text(cx, 100, 'EMBER ATTACK', {
      fontSize: '52px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff6600',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5).setAlpha(0);

    // Title glow
    const titleGlow = this.add.text(cx, 100, 'EMBER ATTACK', {
      fontSize: '52px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffaa00',
      stroke: '#ff6600',
      strokeThickness: 12,
    }).setOrigin(0.5).setAlpha(0);

    // Pulsing glow behind title
    this.tweens.add({
      targets: titleGlow,
      alpha: 0.15,
      duration: 1200,
      delay: 600,
      yoyo: true,
      repeat: -1,
    });

    // Animate title in
    this.tweens.add({
      targets: title,
      alpha: 1,
      y: 110,
      duration: 800,
      ease: 'Back.easeOut',
    });

    // ── Subtitle ──
    this.add.text(cx, 170, '10 Levels  -  Extinguish Every Ember!', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffcc00',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0.8);

    // ── Firetruck character preview ──
    const kid = this.add.image(cx, 310, 'player_hose').setScale(2.5 / TEX_SCALE).setAlpha(0);
    this.tweens.add({
      targets: kid,
      alpha: 1,
      y: 300,
      duration: 600,
      delay: 300,
      ease: 'Back.easeOut',
    });
    // Gentle bob
    this.tweens.add({
      targets: kid,
      y: 305,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      delay: 900,
      ease: 'Sine.easeInOut',
    });

    // ── Best level ──
    const save = loadSave();
    if (save.highestLevel > 0) {
      this.add.text(cx, 370, `Best: Level ${save.highestLevel}`, {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#ffd700',
        stroke: '#000',
        strokeThickness: 2,
      }).setOrigin(0.5);
    }

    // ── Play button (centered) ──
    const btnW = 200;
    const btnH = 55;
    const btnY = 420;

    const playBg = this.add.graphics();
    this.drawButton(playBg, cx, btnY, btnW, btnH, false);

    const playText = this.add.text(cx, btnY, 'PLAY', {
      fontSize: '32px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const playZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });

    playZone.on('pointerover', () => {
      this.drawButton(playBg, cx, btnY, btnW, btnH, true);
      playText.setScale(1.05);
    });
    playZone.on('pointerout', () => {
      this.drawButton(playBg, cx, btnY, btnW, btnH, false);
      playText.setScale(1);
    });
    playZone.on('pointerdown', () => {
      this.cameras.main.fade(300, 0, 0, 0, false, (_cam: any, progress: number) => {
        if (progress >= 1) this.scene.start('Game');
      });
    });

    this.tweens.add({
      targets: [playText],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 800,
      yoyo: true,
      repeat: -1,
      delay: 1000,
    });

    // ── Controls ──
    const controlsY = 500;

    this.add.text(cx, controlsY - 15, 'HOW TO PLAY', {
      fontSize: '14px',
      fontFamily: 'Arial Black, Arial',
      color: '#aaaaaa',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5);

    const controls = [
      ['A / D  or  Arrow Keys', 'Move'],
      ['Mouse', 'Aim'],
      ['Click / Space', 'Shoot'],
    ];

    controls.forEach(([key, action], i) => {
      const y = controlsY + 10 + i * 22;
      this.add.text(cx - 10, y, key, {
        fontSize: '13px',
        fontFamily: 'monospace',
        color: '#ffcc00',
      }).setOrigin(1, 0.5);

      this.add.text(cx + 10, y, action, {
        fontSize: '13px',
        fontFamily: 'Arial',
        color: '#888888',
      }).setOrigin(0, 0.5);
    });
  }

  update() {
    // Drift background fires downward
    for (const fire of this.fires) {
      fire.y += 0.3;
      fire.x += Math.sin(fire.y * 0.01) * 0.3;
      if (fire.y > GAME.HEIGHT + 50) {
        fire.y = -40;
        fire.x = Phaser.Math.Between(30, GAME.WIDTH - 30);
      }
    }
  }

  private drawButton(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number, hover: boolean) {
    g.clear();
    const x = cx - w / 2;
    const y = cy - h / 2;

    if (hover) {
      // Glow
      g.fillStyle(0xff8800, 0.3);
      g.fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 14);
    }

    // Button fill
    g.fillStyle(hover ? 0xff7700 : 0xff5500);
    g.fillRoundedRect(x, y, w, h, 10);

    // Top highlight
    g.fillStyle(0xffffff, hover ? 0.2 : 0.1);
    g.fillRoundedRect(x + 4, y + 2, w - 8, h / 3, { tl: 8, tr: 8, bl: 0, br: 0 });

    // Border
    g.lineStyle(2, hover ? 0xffaa00 : 0xff8800);
    g.strokeRoundedRect(x, y, w, h, 10);
  }
}
