import { EVOLUTION } from '../constants';

export class EvolutionManager {
  tokens: number = 0;
  tier: number = 1;
  private tierGoal: number = EVOLUTION.TIER_1_GOAL;

  addTokens(count: number) {
    this.tokens += count;
  }

  getProgress(): number {
    return Math.min(this.tokens / this.tierGoal, 1);
  }

  getFilledSegments(): number {
    return Math.floor(this.getProgress() * EVOLUTION.BAR_SEGMENTS);
  }

  isMaxed(): boolean {
    return this.tokens >= this.tierGoal;
  }
}
