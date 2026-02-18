import Phaser from 'phaser';
import { GAME, FIRE, LEVELS } from '../constants';
import { FireSprite } from '../entities/FireSprite';

export class FireSpawner {
  private scene: Phaser.Scene;
  group: Phaser.Physics.Arcade.Group;
  private timer!: Phaser.Time.TimerEvent;
  private destroyed: boolean = false;
  private onGroundHit: ((x: number) => void) | null = null;

  private levelIndex: number = 0;  // 0-based index into LEVELS array
  private embersSpawned: number = 0;
  private embersKilled: number = 0;
  private targetEmbers: number;
  private _levelComplete: boolean = false;

  constructor(scene: Phaser.Scene, levelIndex: number = 0, onGroundHit?: (x: number) => void) {
    this.scene = scene;
    this.levelIndex = Phaser.Math.Clamp(levelIndex, 0, LEVELS.length - 1);
    this.targetEmbers = LEVELS[this.levelIndex].embers;
    this.embersSpawned = 0;
    this.embersKilled = 0;
    this._levelComplete = false;
    this.onGroundHit = onGroundHit ?? null;

    this.group = scene.physics.add.group({
      runChildUpdate: true,
    });

    this.scheduleNext();
  }

  /** Level is complete when all embers are spawned and none are left alive */
  get levelComplete(): boolean {
    if (this._levelComplete) return true;
    // All spawned and group is empty (everything either shot or fell)
    if (this.embersSpawned >= this.targetEmbers && this.group.countActive() === 0) {
      this._levelComplete = true;
      return true;
    }
    return false;
  }

  /** Call when an ember is extinguished by water */
  registerKill() {
    this.embersKilled++;
  }

  /** How many embers the player still needs to deal with */
  get embersRemaining(): number {
    return this.targetEmbers - this.embersKilled;
  }

  private scheduleNext() {
    if (this.destroyed) return;
    if (this.embersSpawned >= this.targetEmbers) return; // all spawned

    const level = LEVELS[this.levelIndex];
    const variance = Math.max(50, level.spawnInterval * 0.15);
    const delay = level.spawnInterval + Phaser.Math.Between(-variance, variance);

    this.timer = this.scene.time.delayedCall(Math.max(150, delay), () => {
      if (!this.destroyed) {
        this.spawn();
        this.scheduleNext();
      }
    });
  }

  private spawn() {
    if (this.embersSpawned >= this.targetEmbers) return;

    const x = Phaser.Math.Between(FIRE.MARGIN, GAME.WIDTH - FIRE.MARGIN);
    const fire = new FireSprite(this.scene, x, -20);
    this.group.add(fire, true);

    // Attach ground-hit listener
    if (this.onGroundHit) {
      fire.on('hit-ground', this.onGroundHit);
    }

    const level = LEVELS[this.levelIndex];
    const speed = Phaser.Math.Between(FIRE.MIN_SPEED, FIRE.MAX_SPEED) * level.speedMult;
    const body = fire.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(speed);
    body.setAllowGravity(false);

    this.embersSpawned++;
  }

  destroy() {
    this.destroyed = true;
    if (this.timer) this.timer.destroy();
  }
}
