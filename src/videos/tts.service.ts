import { Injectable } from '@nestjs/common';

@Injectable()
export class TtsService {
  private readonly DECK_HOOKS = {
    deckReveal: [
      'This yard had no deck. Now look at it.',
      'Same backyard. Brand new deck. Here it is.',
      'From bare dirt to a full composite deck in one build.',
      'This is what a deck build looks like when it is done right.',
    ],
    droneTransform: [
      'Watch this yard from above.',
      'Straight down, empty lot to finished deck.',
      'Drone reveal of a full deck build-out.',
      'From the air you can see the whole transformation.',
    ],
    framingDetail: [
      'This is the part nobody else does.',
      'Every post set square, every joist hung true.',
      'Look at that framing up close.',
      'Ledger, joists, blocking. That is how it is done.',
    ],
    outdoorLiving: [
      'This deck is where the family ends up now.',
      'Composite decking, real stairs, lights in the rail.',
      'This is what an outdoor living space should be.',
      'Built to be used every single evening.',
    ],
    beforeAfter: [
      'Same yard. Different deck. Let us show you.',
      'This transformation took two weeks.',
      'Rotten boards and dirt in, clean composite out.',
      'The neighbors will ask who did this.',
    ],
    fullProjectReveal: [
      'Full project reveal. Here it is.',
      'Every board, one deck.',
      'This is what a full deck build looks like from start to finish.',
      'Full walkthrough of a backyard that was brought back to life.',
    ],
  };

  async generateDeckNarration(script: string, style: string): Promise<string> {
    const styleKey = style.toLowerCase().replace(/-/g, '');
    const hooks = this.DECK_HOOKS[styleKey] || this.DECK_HOOKS.beforeAfter;

    const narrationText = script || hooks[Math.floor(Math.random() * hooks.length)];

    console.log(`[TTS] Generating narration: ${narrationText}`);

    // In production this calls the ElevenLabs / OpenAI TTS API and returns an audio URL.
    return `https://deckflip-assets.com/narrations/${Date.now()}.mp3`;
  }

  getHookForStyle(style: string): string {
    const hooks =
      this.DECK_HOOKS[style as keyof typeof this.DECK_HOOKS] ||
      this.DECK_HOOKS.beforeAfter;
    return hooks[Math.floor(Math.random() * hooks.length)];
  }
}
