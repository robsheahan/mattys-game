import Phaser from 'phaser';
import { GAME, PLAYER, TEX_SCALE } from '../constants';

export class Player {
  sprite: Phaser.Physics.Arcade.Sprite;
  private hoseGraphics: Phaser.GameObjects.Graphics;
  private scene: Phaser.Scene;
  aimAngle: number = -Math.PI / 2; // default: straight up

  // Nozzle tip in world coords — updated each frame
  nozzleX: number = 0;
  nozzleY: number = 0;

  constructor(scene: Phaser.Scene, texture: string = 'player') {
    this.scene = scene;

    this.sprite = scene.physics.add.sprite(GAME.WIDTH / 2, PLAYER.Y, texture);
    this.sprite.setScale(1 / TEX_SCALE);
    // Origin: 0.3 horizontally (truck body centered), 1.0 vertically (wheels on ground)
    this.sprite.setOrigin(0.3, 1.0);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body!.setSize(PLAYER.WIDTH * TEX_SCALE, PLAYER.HEIGHT * TEX_SCALE);
    this.sprite.body!.setOffset(0, 0);

    this.hoseGraphics = scene.add.graphics();
    this.hoseGraphics.setDepth(10);
  }

  update() {
    // Keyboard movement
    const cursors = this.scene.input.keyboard!.createCursorKeys();
    const keys = this.scene.input.keyboard!.addKeys('A,D') as {
      A: Phaser.Input.Keyboard.Key;
      D: Phaser.Input.Keyboard.Key;
    };

    let vx = 0;
    if (cursors.left.isDown || keys.A.isDown) vx = -PLAYER.SPEED;
    if (cursors.right.isDown || keys.D.isDown) vx = PLAYER.SPEED;
    (this.sprite.body as Phaser.Physics.Arcade.Body).setVelocityX(vx);

    // Aim toward pointer
    const pointer = this.scene.input.activePointer;
    this.aimAngle = Phaser.Math.Angle.Between(
      this.sprite.x, this.sprite.y,
      pointer.worldX, pointer.worldY
    );

    // Clamp to upper hemisphere only (can't shoot downward)
    if (this.aimAngle > 0) {
      this.aimAngle = this.aimAngle < Math.PI / 2 ? 0 : Math.PI;
    }

    // Hand anchor point (where hose exits the firefighter's grip)
    const handX = this.sprite.x + PLAYER.HAND_DX;
    const handY = this.sprite.y + PLAYER.HAND_DY;

    const cos = Math.cos(this.aimAngle);
    const sin = Math.sin(this.aimAngle);

    // Coupling point (where hose meets nozzle)
    const couplingDist = PLAYER.HOSE_LENGTH - 10;
    const couplingX = handX + cos * couplingDist;
    const couplingY = handY + sin * couplingDist;

    // Nozzle tip
    this.nozzleX = handX + cos * PLAYER.HOSE_LENGTH;
    this.nozzleY = handY + sin * PLAYER.HOSE_LENGTH;

    // ── Draw hose ──
    this.hoseGraphics.clear();

    // Main hose (thick red rubber)
    this.hoseGraphics.lineStyle(5, 0xcc3333);
    this.hoseGraphics.beginPath();
    this.hoseGraphics.moveTo(handX, handY);
    this.hoseGraphics.lineTo(couplingX, couplingY);
    this.hoseGraphics.strokePath();

    // Darker depth stripe on hose
    this.hoseGraphics.lineStyle(1.5, 0x991111);
    this.hoseGraphics.beginPath();
    this.hoseGraphics.moveTo(handX + sin * 2, handY - cos * 2);
    this.hoseGraphics.lineTo(couplingX + sin * 2, couplingY - cos * 2);
    this.hoseGraphics.strokePath();

    // Brass coupling
    this.hoseGraphics.fillStyle(0xccaa44);
    this.hoseGraphics.fillCircle(couplingX, couplingY, 3.5);

    // Nozzle body (silver)
    this.hoseGraphics.lineStyle(4, 0xcccccc);
    this.hoseGraphics.beginPath();
    this.hoseGraphics.moveTo(couplingX, couplingY);
    this.hoseGraphics.lineTo(this.nozzleX, this.nozzleY);
    this.hoseGraphics.strokePath();

    // Nozzle highlight
    this.hoseGraphics.lineStyle(1.5, 0xeeeeee, 0.5);
    this.hoseGraphics.beginPath();
    this.hoseGraphics.moveTo(couplingX - sin * 1.5, couplingY + cos * 1.5);
    this.hoseGraphics.lineTo(this.nozzleX - sin * 1.5, this.nozzleY + cos * 1.5);
    this.hoseGraphics.strokePath();

    // Nozzle opening
    this.hoseGraphics.fillStyle(0x333333);
    this.hoseGraphics.fillCircle(this.nozzleX, this.nozzleY, 2.5);

    // ── Aim dots past nozzle tip ──
    for (let i = 0; i < 4; i++) {
      const t = 12 + i * 14;
      const dx = this.nozzleX + cos * t;
      const dy = this.nozzleY + sin * t;
      this.hoseGraphics.fillStyle(PLAYER.AIM_LINE_COLOR, 0.35 - i * 0.07);
      this.hoseGraphics.fillCircle(dx, dy, 2);
    }
  }
}
