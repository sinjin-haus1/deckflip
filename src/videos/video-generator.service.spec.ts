import { VideoGeneratorService } from './video-generator.service';
import { VideoStyle, AspectRatio } from './schemas/video.schema';

describe('VideoGeneratorService', () => {
  let service: VideoGeneratorService;

  beforeEach(() => {
    service = new VideoGeneratorService();
  });

  it('produces a trending caption with deck hashtags', () => {
    const caption = service.getTrendingCaption(
      VideoStyle.DRONE_TRANSFORM,
      'BUILD',
      'COMPOSITE',
    );
    expect(caption).toMatch(/#deckbuilding|#compositedeck|#deckremodel/);
  });

  it('produces a caption for every video style', () => {
    for (const style of Object.values(VideoStyle)) {
      const caption = service.getTrendingCaption(style, 'BUILD', 'COMPOSITE');
      expect(caption.length).toBeGreaterThan(10);
      expect(caption).toContain('#');
    }
  });

  it('never emits turf or cabinet hashtags', () => {
    for (const style of Object.values(VideoStyle)) {
      const caption = service.getTrendingCaption(style, 'BUILD', 'COMPOSITE');
      expect(caption).not.toMatch(
        /#artificialturf|#turfinstallation|#turfrefinishing|#kitchencabinet/i,
      );
    }
  });

  it('accepts every aspect ratio used by short-form platforms', () => {
    expect(Object.values(AspectRatio)).toEqual(
      expect.arrayContaining(['R9_16', 'R1_1', 'R16_9']),
    );
  });
});
