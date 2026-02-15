import Phaser from 'phaser';
import { GAME, COLORS } from '../constants';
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
        .setScale(0.6 + Math.random() * 1.2)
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

    // Ground strip
    bg.fillStyle(COLORS.GROUND, 0.5);
    bg.fillRect(0, GAME.GROUND_Y, GAME.WIDTH, GAME.GROUND_HEIGHT);

    // ── Title ──
    const title = this.add.text(cx, 100, 'FIRE EVOLUTION', {
      fontSize: '56px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff6600',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5).setAlpha(0);

    // Title glow
    const titleGlow = this.add.text(cx, 100, 'FIRE EVOLUTION', {
      fontSize: '56px',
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

    // Flanking fires next to title
    const fireLeft = this.add.image(cx - 200, 110, 'fire').setScale(2.5).setAlpha(0);
    const fireRight = this.add.image(cx + 200, 110, 'fire').setScale(2.5).setAlpha(0).setFlipX(true);

    this.tweens.add({
      targets: [fireLeft, fireRight],
      alpha: 0.8,
      duration: 600,
      delay: 400,
    });

    this.tweens.add({
      targets: [fireLeft, fireRight],
      scaleX: 2.8,
      scaleY: 2.2,
      duration: 350,
      yoyo: true,
      repeat: -1,
      delay: 500,
    });

    // ── Subtitle ──
    this.add.text(cx, 170, 'Tier 1: Kid with Water Pistol', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffcc00',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0.8);

    // ── Kid character preview ──
    const kid = this.add.image(cx, 310, 'player').setScale(3).setAlpha(0);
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

    // ── Token count ──
    const save = loadSave();
    this.add.text(cx, 380, `Tokens: ${save.tokens}`, {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffd700',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5);

    // ── Buttons row ──
    const btnW = 160;
    const btnH = 50;
    const btnY = 420;
    const gap = 20;

    // Play button (left)
    const playX = cx - btnW / 2 - gap / 2;
    const playBg = this.add.graphics();
    this.drawButton(playBg, playX, btnY, btnW, btnH, false);

    const playText = this.add.text(playX, btnY, 'PLAY', {
      fontSize: '28px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const playZone = this.add.zone(playX, btnY, btnW, btnH).setInteractive({ useHandCursor: true });

    playZone.on('pointerover', () => {
      this.drawButton(playBg, playX, btnY, btnW, btnH, true);
      playText.setScale(1.05);
    });
    playZone.on('pointerout', () => {
      this.drawButton(playBg, playX, btnY, btnW, btnH, false);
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

    // Shop button (right)
    const shopX = cx + btnW / 2 + gap / 2;
    const shopBg = this.add.graphics();
    this.drawShopButton(shopBg, shopX, btnY, btnW, btnH, false);

    const shopText = this.add.text(shopX, btnY, 'SHOP', {
      fontSize: '28px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const shopZone = this.add.zone(shopX, btnY, btnW, btnH).setInteractive({ useHandCursor: true });

    shopZone.on('pointerover', () => {
      this.drawShopButton(shopBg, shopX, btnY, btnW, btnH, true);
      shopText.setScale(1.05);
    });
    shopZone.on('pointerout', () => {
      this.drawShopButton(shopBg, shopX, btnY, btnW, btnH, false);
      shopText.setScale(1);
    });
    shopZone.on('pointerdown', () => {
      this.cameras.main.fade(200, 0, 0, 0, false, (_cam: any, progress: number) => {
        if (progress >= 1) this.scene.start('Shop');
      });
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
      ['Click / Hold', 'Shoot'],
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

  private drawShopButton(g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number, hover: boolean) {
    g.clear();
    const x = cx - w / 2;
    const y = cy - h / 2;

    if (hover) {
      g.fillStyle(0xffcc00, 0.3);
      g.fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 14);
    }

    g.fillStyle(hover ? 0xddaa00 : 0xbb8800);
    g.fillRoundedRect(x, y, w, h, 10);

    g.fillStyle(0xffffff, hover ? 0.2 : 0.1);
    g.fillRoundedRect(x + 4, y + 2, w - 8, h / 3, { tl: 8, tr: 8, bl: 0, br: 0 });

    g.lineStyle(2, hover ? 0xffdd44 : 0xddaa00);
    g.strokeRoundedRect(x, y, w, h, 10);
  }
}
