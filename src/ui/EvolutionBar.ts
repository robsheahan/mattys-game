import Phaser from 'phaser';
import { GAME, EVOLUTION, COLORS } from '../constants';

export class EvolutionBar {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private tierLabel: Phaser.GameObjects.Text;

  private barX = GAME.WIDTH - 220;
  private barY = 16;
  private barWidth = 200;
  private barHeight = 20;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(100);

    this.tierLabel = scene.add.text(this.barX, this.barY - 2, 'Tier 1: Kid', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#aaaaaa',
    }).setScrollFactor(0).setDepth(100).setOrigin(0, 1);

    this.label = scene.add.text(this.barX + this.barWidth / 2, this.barY + this.barHeight + 4, '0 / 500', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#ffffff',
    }).setScrollFactor(0).setDepth(100).setOrigin(0.5, 0);

    this.draw(0, 0);
  }

  update(tokens: number, progress: number) {
    this.draw(tokens, progress);
    this.label.setText(`${tokens} / ${EVOLUTION.TIER_1_GOAL}`);
  }

  private draw(tokens: number, progress: number) {
    const g = this.graphics;
    g.clear();

    const segments = EVOLUTION.BAR_SEGMENTS;
    const segWidth = (this.barWidth - (segments - 1) * 2) / segments;

    // Background
    g.fillStyle(COLORS.BAR_BG, 0.8);
    g.fillRoundedRect(this.barX - 4, this.barY - 4, this.barWidth + 8, this.barHeight + 8, 4);

    const filledSegments = Math.floor(progress * segments);
    const partialFill = (progress * segments) - filledSegments;

    for (let i = 0; i < segments; i++) {
      const sx = this.barX + i * (segWidth + 2);

      if (i < filledSegments) {
        // Fully filled — interpolate orange to gold
        const t = i / segments;
        const color = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(255, 136, 0),  // orange
          new Phaser.Display.Color(255, 215, 0),   // gold
          100, t * 100
        );
        g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
        g.fillRoundedRect(sx, this.barY, segWidth, this.barHeight, 2);
      } else if (i === filledSegments && partialFill > 0) {
        // Partially filled segment
        g.fillStyle(0x555555, 0.5);
        g.fillRoundedRect(sx, this.barY, segWidth, this.barHeight, 2);

        const t = i / segments;
        const color = Phaser.Display.Color.Interpolate.ColorWithColor(
          new Phaser.Display.Color(255, 136, 0),
          new Phaser.Display.Color(255, 215, 0),
          100, t * 100
        );
        g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
        g.fillRoundedRect(sx, this.barY, segWidth * partialFill, this.barHeight, 2);
      } else {
        // Empty
        g.fillStyle(0x555555, 0.5);
        g.fillRoundedRect(sx, this.barY, segWidth, this.barHeight, 2);
      }
    }

    // Border
    g.lineStyle(1, 0x888888, 0.5);
    g.strokeRoundedRect(this.barX - 4, this.barY - 4, this.barWidth + 8, this.barHeight + 8, 4);
  }
}
