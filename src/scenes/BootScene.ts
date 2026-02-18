import Phaser from 'phaser';
import { PLAYER, COLORS, TEX_SCALE } from '../constants';

// Scale helper — multiplies by TEX_SCALE for hi-res textures
const S = (v: number) => v * TEX_SCALE;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.generatePlayerHoseTexture();
    this.generateHoseWaterTexture();
    this.generateFireTexture();
    this.generateSteamTexture();

    this.scene.start('Preload');
  }

  private generatePlayerHoseTexture() {
    const g = this.add.graphics();
    const w = PLAYER.WIDTH;   // 56 — truck body width (game units)
    const h = PLAYER.HEIGHT;  // 56
    const totalW = w + 30;    // 86

    const truckCX = w / 2;    // 28

    // ═══════════════════════════════════════
    //  FIRETRUCK (bottom half)
    // ═══════════════════════════════════════

    const bodyTop = 28;
    const bodyH = 18;

    // Truck main body
    g.fillStyle(0xcc2222);
    g.fillRoundedRect(S(2), S(bodyTop), S(w - 4), S(bodyH), S(3));
    g.lineStyle(S(1), 0x881111);
    g.strokeRoundedRect(S(2), S(bodyTop), S(w - 4), S(bodyH), S(3));

    // Cab (right side, taller)
    const cabL = w - 18;
    const cabTop = bodyTop - 6;
    g.fillStyle(0xdd2222);
    g.fillRoundedRect(S(cabL), S(cabTop), S(16), S(bodyH + 6), { tl: S(4), tr: S(4), bl: S(2), br: S(2) });
    g.lineStyle(S(1), 0x991111);
    g.strokeRoundedRect(S(cabL), S(cabTop), S(16), S(bodyH + 6), { tl: S(4), tr: S(4), bl: S(2), br: S(2) });
    // Rear window
    g.fillStyle(0x223355, 0.8);
    g.fillRoundedRect(S(cabL + 2), S(cabTop + 2), S(12), S(7), S(2));
    g.fillStyle(0x88bbff, 0.3);
    g.fillRect(S(cabL + 3), S(cabTop + 3), S(4), S(2));

    // Emergency lights
    g.fillStyle(0xff3333, 0.9);
    g.fillRoundedRect(S(cabL + 2), S(cabTop - 3), S(5), S(3), S(1));
    g.fillStyle(0x3366ff, 0.9);
    g.fillRoundedRect(S(cabL + 9), S(cabTop - 3), S(5), S(3), S(1));
    g.fillStyle(0xff4444, 0.2);
    g.fillCircle(S(cabL + 4.5), S(cabTop - 1.5), S(4));
    g.fillStyle(0x4477ff, 0.2);
    g.fillCircle(S(cabL + 11.5), S(cabTop - 1.5), S(4));

    // Equipment compartments
    g.fillStyle(0xaa1818);
    g.fillRoundedRect(S(5), S(bodyTop + 3), S(10), S(10), S(1));
    g.fillRoundedRect(S(17), S(bodyTop + 3), S(10), S(10), S(1));
    g.fillStyle(0xcccccc);
    g.fillRect(S(9), S(bodyTop + 7), S(3), S(1.5));
    g.fillRect(S(21), S(bodyTop + 7), S(3), S(1.5));

    // Rear bumper
    g.fillStyle(0xcccccc);
    g.fillRoundedRect(S(1), S(bodyTop + bodyH), S(w - 2), S(3), S(1));
    g.fillStyle(0xff2222);
    g.fillRoundedRect(S(3), S(bodyTop + bodyH - 3), S(4), S(3), S(1));
    g.fillStyle(0xffaa00);
    g.fillRoundedRect(S(w - 7), S(bodyTop + bodyH - 3), S(4), S(3), S(1));

    // Wheel wells
    g.fillStyle(0x111111);
    g.fillRoundedRect(S(4), S(bodyTop + bodyH + 2), S(12), S(6), { tl: 0, tr: 0, bl: S(3), br: S(3) });
    g.fillRoundedRect(S(w - 16), S(bodyTop + bodyH + 2), S(12), S(6), { tl: 0, tr: 0, bl: S(3), br: S(3) });

    // Wheels
    const wheelY = bodyTop + bodyH + 5;
    g.fillStyle(0x222222);
    g.fillCircle(S(10), S(wheelY), S(5));
    g.fillStyle(0x444444);
    g.fillCircle(S(10), S(wheelY), S(3));
    g.fillStyle(0x666666);
    g.fillCircle(S(10), S(wheelY), S(1.5));
    g.fillStyle(0x222222);
    g.fillCircle(S(w - 10), S(wheelY), S(5));
    g.fillStyle(0x444444);
    g.fillCircle(S(w - 10), S(wheelY), S(3));
    g.fillStyle(0x666666);
    g.fillCircle(S(w - 10), S(wheelY), S(1.5));

    // Ladder rack
    g.lineStyle(S(1.5), 0x888888);
    g.beginPath();
    g.moveTo(S(4), S(bodyTop - 1));
    g.lineTo(S(cabL - 2), S(bodyTop - 1));
    g.strokePath();
    g.beginPath();
    g.moveTo(S(4), S(bodyTop + 2));
    g.lineTo(S(cabL - 2), S(bodyTop + 2));
    g.strokePath();
    for (let rx = 7; rx < cabL - 2; rx += 6) {
      g.beginPath();
      g.moveTo(S(rx), S(bodyTop - 1));
      g.lineTo(S(rx), S(bodyTop + 2));
      g.strokePath();
    }

    // Hose reel
    g.lineStyle(S(2), 0xcc3333);
    g.beginPath();
    g.arc(S(6), S(bodyTop + 14), S(4), 0, Math.PI * 2, false);
    g.strokePath();
    g.fillStyle(0x666666);
    g.fillCircle(S(6), S(bodyTop + 14), S(1.5));

    // FD plate
    g.fillStyle(0xffffff, 0.9);
    g.fillRoundedRect(S(truckCX - 6), S(bodyTop + bodyH - 7), S(12), S(5), S(1));
    g.fillStyle(0xcc2222);
    g.fillRect(S(truckCX - 4), S(bodyTop + bodyH - 6), S(2), S(3));
    g.fillRect(S(truckCX - 4), S(bodyTop + bodyH - 6), S(4), S(1));
    g.fillRect(S(truckCX - 4), S(bodyTop + bodyH - 4.5), S(3), S(1));
    g.fillRect(S(truckCX + 1), S(bodyTop + bodyH - 6), S(2), S(3));
    g.beginPath();
    g.arc(S(truckCX + 2), S(bodyTop + bodyH - 4.5), S(2), -Math.PI * 0.5, Math.PI * 0.5, false);
    g.strokePath();

    // ═══════════════════════════════════════
    //  FIREFIGHTER (from behind, on truck roof)
    // ═══════════════════════════════════════
    const ffCX = 22;

    // Helmet
    g.fillStyle(0xeebb00);
    g.fillRoundedRect(S(ffCX - 8), S(0), S(16), S(10), { tl: S(6), tr: S(6), bl: S(3), br: S(3) });
    g.fillStyle(0xddaa00);
    g.fillRoundedRect(S(ffCX - 10), S(8), S(20), S(4), S(2));
    g.fillStyle(0xffdd44, 0.35);
    g.fillRoundedRect(S(ffCX - 5), S(1), S(10), S(4), S(3));
    g.lineStyle(S(1), 0xaa8800);
    g.strokeRoundedRect(S(ffCX - 8), S(0), S(16), S(10), { tl: S(6), tr: S(6), bl: S(3), br: S(3) });
    g.lineStyle(S(1), 0xccaa00);
    g.beginPath();
    g.moveTo(S(ffCX), S(1));
    g.lineTo(S(ffCX), S(9));
    g.strokePath();

    // Neck
    g.fillStyle(COLORS.PLAYER_SKIN);
    g.fillRect(S(ffCX - 3), S(11), S(6), S(2));

    // Turnout coat
    const coatTop = 13;
    const coatH = 14;
    g.fillStyle(0xccaa55);
    g.fillRoundedRect(S(ffCX - 10), S(coatTop), S(20), S(coatH), S(2));
    g.lineStyle(S(0.5), 0xaa8833);
    g.strokeRoundedRect(S(ffCX - 10), S(coatTop), S(20), S(coatH), S(2));
    // Reflective stripes
    g.fillStyle(0xdddddd, 0.85);
    g.fillRect(S(ffCX - 9), S(coatTop + 5), S(18), S(2.5));
    g.fillStyle(0xdddddd, 0.65);
    g.fillRect(S(ffCX - 9), S(coatTop + 10), S(18), S(2));

    // SCBA tank
    g.fillStyle(0x555555);
    g.fillRoundedRect(S(ffCX - 5), S(coatTop + 2), S(10), S(11), S(3));
    g.fillStyle(0x666666);
    g.fillRoundedRect(S(ffCX - 4), S(coatTop + 1), S(8), S(3), { tl: S(3), tr: S(3), bl: 0, br: 0 });
    g.lineStyle(S(1.5), 0x444444);
    g.beginPath();
    g.moveTo(S(ffCX - 5), S(coatTop + 3));
    g.lineTo(S(ffCX - 9), S(coatTop + 6));
    g.strokePath();
    g.beginPath();
    g.moveTo(S(ffCX + 5), S(coatTop + 3));
    g.lineTo(S(ffCX + 9), S(coatTop + 6));
    g.strokePath();
    g.fillStyle(0xccaa44);
    g.fillCircle(S(ffCX), S(coatTop + 1), S(1.5));

    // Left arm
    g.fillStyle(0xccaa55);
    g.fillRoundedRect(S(ffCX - 13), S(coatTop + 2), S(5), S(12), S(2));
    g.fillStyle(0xdddddd, 0.7);
    g.fillRect(S(ffCX - 13), S(coatTop + 8), S(5), S(1.5));
    g.fillStyle(0x333333);
    g.fillRoundedRect(S(ffCX - 13), S(coatTop + 12), S(5), S(4), { tl: 0, tr: 0, bl: S(2), br: S(2) });

    // Right arm
    g.fillStyle(0xccaa55);
    g.fillRoundedRect(S(ffCX + 8), S(coatTop + 1), S(20), S(6), S(2));
    g.fillStyle(0xdddddd, 0.7);
    g.fillRect(S(ffCX + 14), S(coatTop + 4), S(8), S(1.5));
    g.fillStyle(0x333333);
    g.fillRoundedRect(S(ffCX + 26), S(coatTop), S(6), S(7), S(2));

    // ═══════════════════════════════════════
    //  FIRE HOSE (from truck up to hand)
    // ═══════════════════════════════════════
    g.lineStyle(S(5), 0xcc3333);
    g.beginPath();
    g.moveTo(S(10), S(bodyTop + 10));
    g.lineTo(S(12), S(bodyTop));
    g.lineTo(S(ffCX - 2), S(coatTop + coatH - 2));
    g.strokePath();

    g.lineStyle(S(4), 0xcc3333);
    g.beginPath();
    g.moveTo(S(ffCX - 2), S(coatTop + coatH - 2));
    g.lineTo(S(ffCX + 10), S(coatTop + 6));
    g.lineTo(S(ffCX + 28), S(coatTop + 3));
    g.strokePath();

    g.generateTexture('player_hose', S(totalW), S(h));
    g.destroy();
  }

  private generateHoseWaterTexture() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.WATER);
    g.fillCircle(S(6), S(6), S(6));
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(S(4), S(4), S(3));
    g.generateTexture('water_hose', S(12), S(12));
    g.destroy();
  }

  private generateFireTexture() {
    const g = this.add.graphics();
    const r = 12;
    const cx = r + 2;
    const cy = r + 2;
    const size = (r + 2) * 2;

    g.fillStyle(0xff3300, 0.25);
    g.fillCircle(S(cx), S(cy), S(r + 2));
    g.fillStyle(0xff6600, 0.9);
    g.fillCircle(S(cx), S(cy), S(r));
    g.fillStyle(0xffaa00, 0.85);
    g.fillCircle(S(cx), S(cy - 1), S(r * 0.7));
    g.fillStyle(0xffdd44, 0.8);
    g.fillCircle(S(cx), S(cy - 2), S(r * 0.4));
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(S(cx - 1), S(cy - 3), S(r * 0.2));
    g.fillStyle(0xffcc00, 0.5);
    g.fillCircle(S(cx + r * 0.5), S(cy - r * 0.4), S(2));

    g.generateTexture('fire', S(size), S(size));
    g.destroy();
  }

  private generateSteamTexture() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.STEAM, 0.8);
    g.fillCircle(S(4), S(4), S(4));
    g.generateTexture('steam', S(8), S(8));
    g.destroy();
  }
}
