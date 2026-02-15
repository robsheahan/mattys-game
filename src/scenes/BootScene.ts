import Phaser from 'phaser';
import { PLAYER, WATER, FIRE, TOKEN, COLORS } from '../constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.generatePlayerTexture();
    this.generatePlayerHoseTexture();
    this.generatePlayerFFHoseTexture();
    this.generatePlayerMedFFTexture();
    this.generatePlayerLgFFTexture();
    this.generatePlayerTruckTexture();
    this.generateWaterTexture();
    this.generateHoseWaterTexture();
    this.generateBigWaterTexture();
    this.generateHugeWaterTexture();
    this.generateFireTexture();
    this.generateTokenTexture();
    this.generateSteamTexture();

    this.scene.start('Preload');
  }

  private generatePlayerTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    // Extra width for the water pistol sticking out
    const totalW = w + 22;
    const headR = 11;
    const headCX = w / 2;
    const headCY = headR + 1;

    // --- Hair (brown, behind head) ---
    g.fillStyle(0x664422);
    g.fillCircle(headCX, headCY - 2, headR + 2);
    // Fringe across forehead
    g.fillRoundedRect(headCX - headR - 1, headCY - headR, (headR + 1) * 2, 7, 3);

    // --- Head (skin-colored circle) ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillCircle(headCX, headCY, headR);

    // --- Eyes (two dark dots) ---
    g.fillStyle(0x222222);
    g.fillCircle(headCX - 4, headCY - 1, 2);
    g.fillCircle(headCX + 4, headCY - 1, 2);
    // Eye highlights
    g.fillStyle(0xffffff);
    g.fillCircle(headCX - 3.5, headCY - 2, 0.8);
    g.fillCircle(headCX + 4.5, headCY - 2, 0.8);

    // --- Smile (small arc) ---
    g.lineStyle(1.5, 0xcc6644);
    g.beginPath();
    g.arc(headCX, headCY + 3, 4, 0.2, Math.PI - 0.2, false);
    g.strokePath();

    // --- Body (blue t-shirt) ---
    g.fillStyle(COLORS.PLAYER);
    g.fillRoundedRect(4, headCY + headR - 2, w - 8, h - headCY - headR - 10, 3);

    // Shirt collar
    g.fillStyle(0x3366cc);
    g.fillRoundedRect(headCX - 6, headCY + headR - 3, 12, 4, 2);

    // --- Left arm (hanging down, skin) ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(1, headCY + headR + 2, 5, 14, 2);
    // Left hand
    g.fillCircle(3.5, headCY + headR + 16, 3);

    // --- Right arm (extended, holding gun) ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(w - 6, headCY + headR, 14, 5, 2);
    // Right hand gripping gun
    g.fillCircle(w + 7, headCY + headR + 3, 3.5);

    // --- Water pistol ---
    // Tank / grip (bright blue)
    g.fillStyle(0x00bbee);
    g.fillRoundedRect(w + 4, headCY + headR - 4, 9, 12, 2);
    // Barrel (darker blue, longer)
    g.fillStyle(0x0088bb);
    g.fillRoundedRect(w + 10, headCY + headR - 3, 12, 5, { tl: 1, tr: 3, bl: 1, br: 3 });
    // Nozzle tip (orange)
    g.fillStyle(0xff8800);
    g.fillCircle(w + 22, headCY + headR - 0.5, 2.5);
    // Pump handle detail
    g.fillStyle(0x009acc);
    g.fillRect(w + 5, headCY + headR + 6, 7, 2);

    // --- Legs (dark pants) ---
    g.fillStyle(0x334466);
    g.fillRoundedRect(8, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 16, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });

    // --- Shoes (dark) ---
    g.fillStyle(0x222222);
    g.fillRoundedRect(6, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 18, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });

    g.generateTexture('player', totalW, h);
    g.destroy();
  }

  private generateWaterTexture() {
    const g = this.add.graphics();
    const r = WATER.RADIUS;
    g.fillStyle(COLORS.WATER);
    g.fillCircle(r, r, r);
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(r - 1, r - 1, r / 2);
    g.generateTexture('water', r * 2, r * 2);
    g.destroy();
  }

  private generateFireTexture() {
    const g = this.add.graphics();
    const r = 12;
    const cx = r + 2;
    const cy = r + 2;
    const size = (r + 2) * 2;

    // Outer glow (soft red)
    g.fillStyle(0xff3300, 0.25);
    g.fillCircle(cx, cy, r + 2);

    // Main ember body (warm orange)
    g.fillStyle(0xff6600, 0.9);
    g.fillCircle(cx, cy, r);

    // Inner core (bright orange-yellow)
    g.fillStyle(0xffaa00, 0.85);
    g.fillCircle(cx, cy - 1, r * 0.7);

    // Hot center (yellow-white)
    g.fillStyle(0xffdd44, 0.8);
    g.fillCircle(cx, cy - 2, r * 0.4);

    // White-hot spot
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(cx - 1, cy - 3, r * 0.2);

    // Small spark detail on edge
    g.fillStyle(0xffcc00, 0.5);
    g.fillCircle(cx + r * 0.5, cy - r * 0.4, 2);

    g.generateTexture('fire', size, size);
    g.destroy();
  }

  private generateTokenTexture() {
    const g = this.add.graphics();
    const r = TOKEN.RADIUS;

    // Gold circle
    g.fillStyle(COLORS.TOKEN);
    g.fillCircle(r, r, r);

    // Shine highlight
    g.fillStyle(COLORS.TOKEN_SHINE, 0.6);
    g.fillCircle(r - 2, r - 2, r / 2);

    // Inner ring
    g.lineStyle(1, 0xcc9900);
    g.strokeCircle(r, r, r - 2);

    g.generateTexture('token', r * 2, r * 2);
    g.destroy();
  }

  private generatePlayerHoseTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const totalW = w + 28;
    const headR = 11;
    const headCX = w / 2;
    const headCY = headR + 1;

    // --- Hair ---
    g.fillStyle(0x664422);
    g.fillCircle(headCX, headCY - 2, headR + 2);
    g.fillRoundedRect(headCX - headR - 1, headCY - headR, (headR + 1) * 2, 7, 3);

    // --- Head ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillCircle(headCX, headCY, headR);

    // --- Eyes ---
    g.fillStyle(0x222222);
    g.fillCircle(headCX - 4, headCY - 1, 2);
    g.fillCircle(headCX + 4, headCY - 1, 2);
    g.fillStyle(0xffffff);
    g.fillCircle(headCX - 3.5, headCY - 2, 0.8);
    g.fillCircle(headCX + 4.5, headCY - 2, 0.8);

    // --- Smile (bigger grin with hose!) ---
    g.lineStyle(1.5, 0xcc6644);
    g.beginPath();
    g.arc(headCX, headCY + 2, 5, 0.1, Math.PI - 0.1, false);
    g.strokePath();

    // --- Body (red shirt — upgraded!) ---
    g.fillStyle(0xcc2222);
    g.fillRoundedRect(4, headCY + headR - 2, w - 8, h - headCY - headR - 10, 3);

    // Shirt collar
    g.fillStyle(0x991111);
    g.fillRoundedRect(headCX - 6, headCY + headR - 3, 12, 4, 2);

    // --- Left arm (holding hose body) ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(1, headCY + headR + 2, 5, 14, 2);
    g.fillCircle(3.5, headCY + headR + 16, 3);
    // Hose coil on left side
    g.lineStyle(3, 0x888888);
    g.beginPath();
    g.arc(4, headCY + headR + 20, 5, -Math.PI * 0.8, Math.PI * 0.4, false);
    g.strokePath();

    // --- Right arm (extended, gripping hose nozzle) ---
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(w - 6, headCY + headR - 2, 16, 6, 2);
    g.fillCircle(w + 9, headCY + headR + 2, 3.5);

    // --- Fire hose ---
    // Hose pipe (thick grey tube)
    g.fillStyle(0x888888);
    g.fillRoundedRect(w + 2, headCY + headR - 4, 8, 14, 3);
    // Hose barrel (wide dark metal)
    g.fillStyle(0x666666);
    g.fillRoundedRect(w + 8, headCY + headR - 5, 16, 8, { tl: 2, tr: 4, bl: 2, br: 4 });
    // Nozzle ring
    g.fillStyle(0xdddddd);
    g.fillRoundedRect(w + 22, headCY + headR - 6, 4, 10, 2);
    // Nozzle tip (red)
    g.fillStyle(0xff3333);
    g.fillRoundedRect(w + 25, headCY + headR - 4, 3, 6, 1);
    // Pressure gauge on top
    g.fillStyle(0xcccccc);
    g.fillCircle(w + 14, headCY + headR - 7, 3);
    g.fillStyle(0xff0000);
    g.fillCircle(w + 14, headCY + headR - 7, 1.5);

    // --- Legs ---
    g.fillStyle(0x334466);
    g.fillRoundedRect(8, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 16, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });

    // --- Shoes ---
    g.fillStyle(0x222222);
    g.fillRoundedRect(6, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 18, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });

    g.generateTexture('player_hose', totalW, h);
    g.destroy();
  }

  private generateHoseWaterTexture() {
    const g = this.add.graphics();
    // Bigger water blob for the hose
    g.fillStyle(COLORS.WATER);
    g.fillCircle(6, 6, 6);
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(4, 4, 3);
    g.generateTexture('water_hose', 12, 12);
    g.destroy();
  }

  /** Draw base kid body (reused across all weapon tiers) */
  private drawKidBody(g: Phaser.GameObjects.Graphics, shirtColor: number, collarColor: number) {
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const headR = 11;
    const headCX = w / 2;
    const headCY = headR + 1;

    // Hair
    g.fillStyle(0x664422);
    g.fillCircle(headCX, headCY - 2, headR + 2);
    g.fillRoundedRect(headCX - headR - 1, headCY - headR, (headR + 1) * 2, 7, 3);

    // Head
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillCircle(headCX, headCY, headR);

    // Eyes
    g.fillStyle(0x222222);
    g.fillCircle(headCX - 4, headCY - 1, 2);
    g.fillCircle(headCX + 4, headCY - 1, 2);
    g.fillStyle(0xffffff);
    g.fillCircle(headCX - 3.5, headCY - 2, 0.8);
    g.fillCircle(headCX + 4.5, headCY - 2, 0.8);

    // Smile
    g.lineStyle(1.5, 0xcc6644);
    g.beginPath();
    g.arc(headCX, headCY + 2, 5, 0.1, Math.PI - 0.1, false);
    g.strokePath();

    // Body
    g.fillStyle(shirtColor);
    g.fillRoundedRect(4, headCY + headR - 2, w - 8, h - headCY - headR - 10, 3);

    // Collar
    g.fillStyle(collarColor);
    g.fillRoundedRect(headCX - 6, headCY + headR - 3, 12, 4, 2);

    // Left arm
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(1, headCY + headR + 2, 5, 14, 2);
    g.fillCircle(3.5, headCY + headR + 16, 3);

    // Right arm (extended)
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRoundedRect(w - 6, headCY + headR - 2, 16, 6, 2);
    g.fillCircle(w + 9, headCY + headR + 2, 3.5);

    // Legs
    g.fillStyle(0x334466);
    g.fillRoundedRect(8, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 16, h - 14, 8, 14, { tl: 0, tr: 0, bl: 2, br: 2 });

    // Shoes
    g.fillStyle(0x222222);
    g.fillRoundedRect(6, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });
    g.fillRoundedRect(w - 18, h - 3, 12, 3, { tl: 0, tr: 0, bl: 2, br: 2 });
  }

  private generatePlayerFFHoseTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const headR = 11;
    const headCY = headR + 1;

    this.drawKidBody(g, 0xcc6600, 0x994400); // orange firefighter shirt

    // Firefighter helmet
    g.fillStyle(0xffcc00);
    g.fillRoundedRect(w / 2 - 13, 0, 26, 8, 3);
    g.fillStyle(0xddaa00);
    g.fillRoundedRect(w / 2 - 10, 2, 20, 4, 2);
    // Badge
    g.fillStyle(0xff0000);
    g.fillCircle(w / 2, 5, 2);

    // Thick fire hose
    g.fillStyle(0xaa4400);
    g.fillRoundedRect(w + 2, headCY + headR - 6, 10, 16, 3);
    // Wide nozzle
    g.fillStyle(0x888888);
    g.fillRoundedRect(w + 9, headCY + headR - 7, 14, 8, { tl: 2, tr: 4, bl: 2, br: 4 });
    // Nozzle mouth (wide)
    g.fillStyle(0xcccccc);
    g.fillRoundedRect(w + 21, headCY + headR - 8, 5, 10, 2);
    // Red accent
    g.fillStyle(0xff3333);
    g.fillRect(w + 3, headCY + headR + 8, 8, 2);

    g.generateTexture('player_ff_hose', w + 28, h);
    g.destroy();
  }

  private generatePlayerMedFFTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const headR = 11;
    const headCY = headR + 1;

    this.drawKidBody(g, 0x2244aa, 0x112277); // dark blue firefighter

    // Better helmet
    g.fillStyle(0xeeeeee);
    g.fillRoundedRect(w / 2 - 14, -1, 28, 10, 4);
    g.fillStyle(0xcccccc);
    g.fillRoundedRect(w / 2 - 11, 2, 22, 5, 2);
    // Visor
    g.fillStyle(0x88ccff, 0.6);
    g.fillRoundedRect(w / 2 - 8, 6, 16, 3, 1);
    // Badge
    g.fillStyle(0xffcc00);
    g.fillCircle(w / 2, 4, 2.5);

    // Medium fire hose with tank
    g.fillStyle(0x666666);
    g.fillRoundedRect(w + 1, headCY + headR - 8, 12, 18, 4);
    // Barrel
    g.fillStyle(0x555555);
    g.fillRoundedRect(w + 10, headCY + headR - 8, 16, 9, { tl: 2, tr: 5, bl: 2, br: 5 });
    // Wide nozzle
    g.fillStyle(0xdddddd);
    g.fillRoundedRect(w + 24, headCY + headR - 10, 6, 13, 3);
    // Pressure dial
    g.fillStyle(0x44ff44);
    g.fillCircle(w + 7, headCY + headR - 10, 3);
    g.fillStyle(0x222222);
    g.fillCircle(w + 7, headCY + headR - 10, 1.5);

    g.generateTexture('player_med_ff', w + 32, h);
    g.destroy();
  }

  private generatePlayerLgFFTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const headR = 11;
    const headCY = headR + 1;

    this.drawKidBody(g, 0x222222, 0x111111); // black tactical

    // Full firefighter helmet with face shield
    g.fillStyle(0xff4400);
    g.fillRoundedRect(w / 2 - 14, -2, 28, 12, 5);
    g.fillStyle(0xcc3300);
    g.fillRoundedRect(w / 2 - 11, 2, 22, 6, 3);
    g.fillStyle(0xffaa00, 0.4);
    g.fillRoundedRect(w / 2 - 9, 7, 18, 4, 2);
    // Cross emblem
    g.fillStyle(0xffffff);
    g.fillRect(w / 2 - 1, 2, 2, 6);
    g.fillRect(w / 2 - 3, 4, 6, 2);

    // Large hose cannon
    g.fillStyle(0x555555);
    g.fillRoundedRect(w, headCY + headR - 10, 14, 22, 4);
    // Double barrel
    g.fillStyle(0x444444);
    g.fillRoundedRect(w + 11, headCY + headR - 10, 18, 6, { tl: 2, tr: 4, bl: 2, br: 4 });
    g.fillRoundedRect(w + 11, headCY + headR - 2, 18, 6, { tl: 2, tr: 4, bl: 2, br: 4 });
    // Giant nozzle
    g.fillStyle(0xeeeeee);
    g.fillRoundedRect(w + 27, headCY + headR - 12, 7, 16, 3);
    // Red danger stripe
    g.fillStyle(0xff0000);
    g.fillRect(w + 1, headCY + headR + 10, 12, 2);

    g.generateTexture('player_lg_ff', w + 36, h);
    g.destroy();
  }

  private generatePlayerTruckTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;
    const h = PLAYER.HEIGHT;
    const headR = 11;
    const headCY = headR + 1;

    this.drawKidBody(g, 0xcc0000, 0x990000); // fire truck red

    // Gold captain helmet
    g.fillStyle(0xffd700);
    g.fillRoundedRect(w / 2 - 15, -3, 30, 13, 5);
    g.fillStyle(0xffaa00);
    g.fillRoundedRect(w / 2 - 12, 1, 24, 7, 3);
    // Star emblem
    g.fillStyle(0xffffff);
    g.fillCircle(w / 2, 4, 3);
    g.fillStyle(0xffd700);
    g.fillCircle(w / 2, 4, 1.5);

    // Massive truck cannon
    g.fillStyle(0xcc0000);
    g.fillRoundedRect(w - 2, headCY + headR - 12, 16, 26, 5);
    // Triple barrel array
    g.fillStyle(0x999999);
    g.fillRoundedRect(w + 12, headCY + headR - 12, 20, 5, { tl: 1, tr: 4, bl: 1, br: 4 });
    g.fillRoundedRect(w + 12, headCY + headR - 4, 22, 6, { tl: 1, tr: 4, bl: 1, br: 4 });
    g.fillRoundedRect(w + 12, headCY + headR + 4, 20, 5, { tl: 1, tr: 4, bl: 1, br: 4 });
    // Mega nozzle
    g.fillStyle(0xdddddd);
    g.fillRoundedRect(w + 30, headCY + headR - 14, 8, 20, 4);
    g.fillStyle(0xff4400);
    g.fillRoundedRect(w + 36, headCY + headR - 12, 4, 16, 2);
    // Warning lights
    g.fillStyle(0xff0000);
    g.fillCircle(w + 4, headCY + headR - 14, 3);
    g.fillStyle(0x0066ff);
    g.fillCircle(w + 12, headCY + headR - 14, 3);

    g.generateTexture('player_truck', w + 42, h);
    g.destroy();
  }

  private generateBigWaterTexture() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.WATER);
    g.fillCircle(8, 8, 8);
    g.fillStyle(0xffffff, 0.35);
    g.fillCircle(5, 5, 4);
    g.generateTexture('water_big', 16, 16);
    g.destroy();
  }

  private generateHugeWaterTexture() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.WATER);
    g.fillCircle(10, 10, 10);
    g.fillStyle(0x88ddff, 0.5);
    g.fillCircle(10, 10, 7);
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(7, 7, 4);
    g.generateTexture('water_huge', 20, 20);
    g.destroy();
  }

  private generateSteamTexture() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.STEAM, 0.8);
    g.fillCircle(4, 4, 4);
    g.generateTexture('steam', 8, 8);
    g.destroy();
  }
}
