import Phaser from 'phaser';
import { GAME, FIRE, LEVELS } from '../constants';
import { FireSprite } from '../entities/FireSprite';

export class FireSpawner {
  private scene: Phaser.Scene;
  group: Phaser.Physics.Arcade.Group;
  private timer!: Phaser.Time.TimerEvent;
  private weaponSpeedMult: number;
  private _level: number = 1;
  private destroyed: boolean = false;

  constructor(scene: Phaser.Scene, weaponSpeedMult: number = 1) {
    this.scene = scene;
    this.weaponSpeedMult = weaponSpeedMult;
    this.group = scene.physics.add.group({
      runChildUpdate: true,
    });

    this.scheduleNext();
  }

  get level() { return this._level; }

  setLevel(level: number) {
    this._level = Phaser.Math.Clamp(level, 1, LEVELS.TOTAL);
  }

  private scheduleNext() {
    if (this.destroyed) return;

    const interval = LEVELS.spawnInterval(this._level);
    const variance = LEVELS.spawnVariance(this._level);
    const delay = interval + Phaser.Math.Between(-variance, variance);

    this.timer = this.scene.time.delayedCall(Math.max(150, delay), () => {
      if (!this.destroyed) {
        this.spawn();
        this.scheduleNext();
      }
    });
  }

  private spawn() {
    const x = Phaser.Math.Between(FIRE.MARGIN, GAME.WIDTH - FIRE.MARGIN);
    const fire = new FireSprite(this.scene, x, -20);
    this.group.add(fire, true);

    const levelSpeed = LEVELS.speedMult(this._level);
    const speed = Phaser.Math.Between(FIRE.MIN_SPEED, FIRE.MAX_SPEED) * levelSpeed * this.weaponSpeedMult;
    const body = fire.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(speed);
    body.setAllowGravity(false);
  }

  destroy() {
    this.destroyed = true;
    if (this.timer) this.timer.destroy();
  }
}
