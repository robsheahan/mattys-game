import Phaser from 'phaser';
import { GAME, PLAYER } from '../constants';

export class Player {
  sprite: Phaser.Physics.Arcade.Sprite;
  aimLine: Phaser.GameObjects.Graphics;
  private scene: Phaser.Scene;
  aimAngle: number = -Math.PI / 2; // default: straight up

  constructor(scene: Phaser.Scene, texture: string = 'player') {
    this.scene = scene;

    this.sprite = scene.physics.add.sprite(GAME.WIDTH / 2, PLAYER.Y, texture);
    // Origin shifted left so the body (not gun) is centered
    this.sprite.setOrigin(0.32, 0.5);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body!.setSize(PLAYER.WIDTH, PLAYER.HEIGHT);
    this.sprite.body!.setOffset(2, 0);

    this.aimLine = scene.add.graphics();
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

    // Draw aim line from the gun nozzle
    this.aimLine.clear();
    this.aimLine.lineStyle(2, PLAYER.AIM_LINE_COLOR, PLAYER.AIM_LINE_ALPHA);
    const startX = this.sprite.x + 26;
    const startY = this.sprite.y - 5;
    const endX = startX + Math.cos(this.aimAngle) * PLAYER.AIM_LINE_LENGTH;
    const endY = startY + Math.sin(this.aimAngle) * PLAYER.AIM_LINE_LENGTH;
    this.aimLine.beginPath();
    this.aimLine.moveTo(startX, startY);
    this.aimLine.lineTo(endX, endY);
    this.aimLine.strokePath();

    // Dotted extension
    const dotLen = 30;
    for (let i = 0; i < 3; i++) {
      const t = PLAYER.AIM_LINE_LENGTH + 10 + i * 12;
      const dx = startX + Math.cos(this.aimAngle) * t;
      const dy = startY + Math.sin(this.aimAngle) * t;
      this.aimLine.fillStyle(PLAYER.AIM_LINE_COLOR, 0.3 - i * 0.08);
      this.aimLine.fillCircle(dx, dy, 2);
    }
  }
}
