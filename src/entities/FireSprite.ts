import Phaser from 'phaser';
import { GAME, FIRE, TEX_SCALE } from '../constants';

export class FireSprite extends Phaser.Physics.Arcade.Sprite {
  private swayOffset: number;
  private hitGround: boolean = false;
  hp: number = 1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'fire');
    this.setScale(1 / TEX_SCALE);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.swayOffset = Math.random() * Math.PI * 2;

    const speed = Phaser.Math.Between(FIRE.MIN_SPEED, FIRE.MAX_SPEED);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(speed);
    body.setAllowGravity(false);
    body.setCircle(10 * TEX_SCALE, 4 * TEX_SCALE, 4 * TEX_SCALE);

    const s = 1 / TEX_SCALE;
    // Gentle pulsing glow
    scene.tweens.add({
      targets: this,
      scaleX: { from: 0.85 * s, to: 1.1 * s },
      scaleY: { from: 1.1 * s, to: 0.85 * s },
      duration: 400 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
    });

    // Slow spin
    scene.tweens.add({
      targets: this,
      angle: 360,
      duration: 3000 + Math.random() * 2000,
      repeat: -1,
    });

    // Slight alpha flicker
    scene.tweens.add({
      targets: this,
      alpha: { from: 0.8, to: 1 },
      duration: 200 + Math.random() * 300,
      yoyo: true,
      repeat: -1,
    });
  }

  preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    // Gentle horizontal drift (like a floating ember)
    this.x += Math.sin(time * 0.002 + this.swayOffset) * FIRE.SWAY_AMOUNT;

    // Fire hits the ground
    if (!this.hitGround && this.y >= GAME.GROUND_Y - 5) {
      this.hitGround = true;
      this.emit('hit-ground', this.x);
      this.destroy();
    } else if (this.y > GAME.GROUND_Y + 40) {
      this.destroy();
    }
  }

  /** Called when water hits this ember — plays sizzle-out animation */
  sizzleOut(): { x: number; y: number } {
    const pos = { x: this.x, y: this.y };

    // Stop physics
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }

    // Sizzle: shrink, fade, change tint to grey
    this.setTint(0x888888);
    this.scene.tweens.add({
      targets: this,
      scaleX: 0,
      scaleY: 0,
      alpha: 0,
      duration: 250,
      ease: 'Power2',
      onComplete: () => {
        if (this.active) this.destroy();
      },
    });

    // Remove from physics immediately so it can't be hit again
    if (this.body) {
      this.body.enable = false;
    }

    return pos;
  }
}
