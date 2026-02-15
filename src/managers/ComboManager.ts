import { COMBO } from '../constants';

export class ComboManager {
  combo: number = 0;
  private lastHitTime: number = 0;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  registerHit() {
    const now = this.scene.time.now;
    if (now - this.lastHitTime > COMBO.DECAY_TIME) {
      this.combo = 0;
    }
    this.combo++;
    this.lastHitTime = now;
  }

  getMultiplier(): number {
    return 1 + this.combo * COMBO.MULTIPLIER_PER;
  }

  update() {
    const now = this.scene.time.now;
    if (this.combo > 0 && now - this.lastHitTime > COMBO.DECAY_TIME) {
      this.combo = 0;
    }
  }

  isActive(): boolean {
    return this.combo > 1;
  }
}
