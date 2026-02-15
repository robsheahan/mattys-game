import Phaser from 'phaser';
import { COLORS } from '../constants';

export class ScoreDisplay {
  private scene: Phaser.Scene;
  private scoreText: Phaser.GameObjects.Text;
  private comboText: Phaser.GameObjects.Text;
  private tokenText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.scoreText = scene.add.text(16, 38, 'Score: 0', {
      fontSize: '24px',
      fontFamily: 'Arial Black, Arial',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 4,
    }).setScrollFactor(0).setDepth(100);

    this.comboText = scene.add.text(16, 70, '', {
      fontSize: '20px',
      fontFamily: 'Arial Black, Arial',
      color: '#ff4444',
      stroke: '#000',
      strokeThickness: 3,
    }).setScrollFactor(0).setDepth(100);

    this.tokenText = scene.add.text(16, 98, 'Tokens: 0', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffd700',
      stroke: '#000',
      strokeThickness: 2,
    }).setScrollFactor(0).setDepth(100);
  }

  updateScore(score: number) {
    this.scoreText.setText(`Score: ${Math.floor(score)}`);
  }

  updateCombo(combo: number) {
    if (combo > 1) {
      this.comboText.setText(`Combo x${combo}!`);
      this.comboText.setAlpha(1);

      // Punch animation
      this.scene.tweens.add({
        targets: this.comboText,
        scaleX: 1.3,
        scaleY: 1.3,
        duration: 80,
        yoyo: true,
      });
    } else {
      this.comboText.setAlpha(0);
    }
  }

  updateTokens(tokens: number) {
    this.tokenText.setText(`Tokens: ${tokens}`);
  }
}
