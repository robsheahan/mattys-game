import Phaser from 'phaser';
import { JUICE } from '../constants';

export class JuiceManager {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  screenShake(intensity?: number, duration?: number) {
    this.scene.cameras.main.shake(
      duration ?? JUICE.SHAKE_DURATION,
      (intensity ?? JUICE.SHAKE_INTENSITY) / 1000
    );
  }

  critShake() {
    this.scene.cameras.main.shake(
      JUICE.CRIT_SHAKE_DURATION,
      JUICE.CRIT_SHAKE_INTENSITY / 1000
    );
  }

  whiteFlash() {
    this.scene.cameras.main.flash(JUICE.FLASH_DURATION, 255, 255, 255, false, (_cam: any, progress: number) => {
      // Flash callback — fades automatically
    });
  }

  squashStretch(target: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image, baseScale: number = 1) {
    // Kill any in-flight squash tween so rapid fire doesn't drift scale
    this.scene.tweens.killTweensOf(target);
    target.setScale(baseScale);
    this.scene.tweens.add({
      targets: target,
      scaleX: baseScale * JUICE.SQUASH_SCALE,
      scaleY: baseScale * JUICE.STRETCH_SCALE,
      duration: JUICE.SQUASH_DURATION,
      yoyo: true,
      ease: 'Bounce.easeOut',
    });
  }

  popScale(target: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image, from: number = 0, to: number = 1) {
    target.setScale(from);
    this.scene.tweens.add({
      targets: target,
      scaleX: to,
      scaleY: to,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  floatText(x: number, y: number, text: string, color: string = '#ffffff', size: number = 20) {
    const t = this.scene.add.text(x, y, text, {
      fontSize: `${size}px`,
      fontFamily: 'Arial Black, Arial',
      color,
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: t,
      y: y - 50,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 800,
      ease: 'Power2',
      onComplete: () => t.destroy(),
    });
  }
}
