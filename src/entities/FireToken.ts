import Phaser from 'phaser';
import { GAME, TOKEN } from '../constants';

export class FireToken extends Phaser.Physics.Arcade.Sprite {
  collected: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'token');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(TOKEN.RADIUS);
    body.setAllowGravity(true);
    body.setGravityY(TOKEN.GRAVITY_Y);
    body.setBounce(TOKEN.BOUNCE);
    body.setCollideWorldBounds(true);

    // Random horizontal scatter
    body.setVelocity(
      Phaser.Math.Between(-80, 80),
      Phaser.Math.Between(-150, -50)
    );

    // Spin animation
    scene.tweens.add({
      targets: this,
      angle: 360,
      duration: 1000,
      repeat: -1,
    });

    // Glint effect
    scene.tweens.add({
      targets: this,
      alpha: { from: 1, to: 0.6 },
      duration: 300,
      yoyo: true,
      repeat: -1,
      delay: Math.random() * 300,
    });
  }

  preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    // Auto-collect when near ground
    if (!this.collected && this.y >= TOKEN.COLLECT_Y) {
      this.collected = true;
      this.emit('collected');

      // Float-up and fade collect animation
      this.scene.tweens.add({
        targets: this,
        y: this.y - 30,
        alpha: 0,
        scaleX: 1.5,
        scaleY: 1.5,
        duration: 300,
        onComplete: () => this.destroy(),
      });
    }
  }
}
