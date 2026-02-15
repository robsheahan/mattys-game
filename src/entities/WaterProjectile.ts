import Phaser from 'phaser';
import { WATER } from '../constants';

export class WaterProjectile extends Phaser.Physics.Arcade.Sprite {
  private spawnTime: number;
  private speed: number;

  constructor(scene: Phaser.Scene, x: number, y: number, angle: number, texture: string = 'water', speed: number = WATER.SPEED) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.spawnTime = scene.time.now;
    this.speed = speed;

    if (texture === 'water') {
      this.setScale(0.8 + Math.random() * 0.4);
    }

    this.launch(angle, speed);
  }

  launch(angle: number, speed: number = this.speed) {
    this.speed = speed;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const radius = this.texture.key === 'water_hose' ? 6 : WATER.RADIUS;
    body.setCircle(radius);
    body.setAllowGravity(true);
    body.setGravityY(WATER.GRAVITY_Y);

    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    body.setVelocity(vx, vy);
  }

  preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    if (time - this.spawnTime > WATER.MAX_ALIVE || this.y > 620 || this.y < -50 || this.x < -50 || this.x > 850) {
      this.destroy();
    }
  }
}
