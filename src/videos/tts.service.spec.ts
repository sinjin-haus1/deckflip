import { TtsService } from './tts.service';
import { VideoStyle } from './schemas/video.schema';

describe('TtsService', () => {
  let service: TtsService;

  beforeEach(() => {
    service = new TtsService();
  });

  it('returns a narration asset url for a style', async () => {
    const url = await service.generateDeckNarration('', VideoStyle.DECK_REVEAL);
    expect(url).toContain('/narrations/');
    expect(url.endsWith('.mp3')).toBe(true);
  });

  it('uses the caller script when one is supplied', async () => {
    const url = await service.generateDeckNarration(
      'Custom script for this deck build',
      VideoStyle.DRONE_TRANSFORM,
    );
    expect(url).toContain('/narrations/');
  });

  it('falls back to before/after hooks for an unknown style', () => {
    const hook = service.getHookForStyle('NOT_A_REAL_STYLE');
    expect(typeof hook).toBe('string');
    expect(hook.length).toBeGreaterThan(10);
  });

  it('never returns turf or cabinet copy', () => {
    for (const style of Object.values(VideoStyle)) {
      const hook = service.getHookForStyle(style);
      expect(hook).not.toMatch(/cabinet|refinish|spray booth|turf|artificial grass/i);
    }
  });
});
