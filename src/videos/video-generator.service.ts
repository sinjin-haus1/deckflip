import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { VideoStyle } from './schemas/video.schema';

@Injectable()
export class VideoGeneratorService {
  private readonly OUTPUT_DIR = path.join(process.cwd(), 'public', 'videos');

  constructor() {
    if (!fs.existsSync(this.OUTPUT_DIR)) {
      fs.mkdirSync(this.OUTPUT_DIR, { recursive: true });
    }
  }

  async generateVideo(
    beforeImageUrl: string,
    afterImageUrl: string,
    style: VideoStyle,
    aspectRatio: string,
    narrationUrl?: string,
  ): Promise<string> {
    console.log(`[VideoGenerator] Starting generation:
      Style: ${style}
      Aspect Ratio: ${aspectRatio}
      Before: ${beforeImageUrl}
      After: ${afterImageUrl}
      Narration: ${narrationUrl || 'none'}
    `);

    // Simulated video generation - in production, this would use FFmpeg
    // to stitch together images with text overlays and narration

    const outputFilename = `video_${Date.now()}.mp4`;
    const outputPath = path.join(this.OUTPUT_DIR, outputFilename);

    // Create a placeholder file to simulate video output
    fs.writeFileSync(outputPath, Buffer.from('placeholder-video'));

    // In production, FFmpeg command would look like:
    // ffmpeg -framerate 1/3 -i before.jpg -framerate 1/3 -i after.jpg \
    //   -i narration.mp3 -vf "scale=1080:1920" \
    //   -shortest -pix_fmt yuv420p output.mp4

    const videoUrl = `/videos/${outputFilename}`;
    console.log(`[VideoGenerator] Video generated: ${videoUrl}`);

    return videoUrl;
  }

  getTrendingCaption(style: VideoStyle, jobType: string, deckMaterial: string): string {
    const captionTemplates = {
      [VideoStyle.DECK_REVEAL]: [
        `From bare dirt to a full deck in one build 🪵 #deckbuilding #compositedeck`,
        `This yard had no deck. Now look at it 👀 #deckbuilding #beforeandafter`,
        `Watch the whole build come together 🔥 #deckbuilding #satisfyingprocess`,
      ],
      [VideoStyle.DRONE_TRANSFORM]: [
        `Straight down, empty yard to finished deck 🚁 #deckbuilding #deckremodel`,
        `Drone reveal of a full deck build-out 🔥 #deckbuilding #compositedeck`,
        `From the air you can see the whole transformation 👀 #deckmakeover #beforeandafter`,
      ],
      [VideoStyle.FRAMING_DETAIL]: [
        `Close-up on that framing ✨ #deckbuilding #satisfyingprocess`,
        `Nobody else sees the detail work like this 👀 #deckbuilding #beforeandafter`,
        `Posts set square, joists hung true 🪵 #deckbuilding #compositedeck`,
      ],
      [VideoStyle.OUTDOOR_LIVING]: [
        `This is where the family ends up now 🌙 #outdoorliving #compositedeck`,
        `Composite decking, real stairs, lights in the rail 👀 #outdoorliving #deckbuilding`,
        `Built to be used every single evening 🔥 #outdoorliving #deckmakeover`,
      ],
      [VideoStyle.BEFORE_AFTER]: [
        `Same yard. Brand new deck 👇 #beforeandafter #deckbuilding`,
        `This one hit different 🔥 #deckbuilding #beforeandafter`,
        `Wait for it\u2026 😏 #deckbuilding #deckremodel`,
      ],
      [VideoStyle.FULL_PROJECT_REVEAL]: [
        `Full project reveal ✨ #deckbuilding #compositedeck`,
        `From dirt and rotted boards to a whole new deck 🔥 #deckmakeover #beforeandafter`,
        `Every board, one deck 🌟 #deckbuilding #homeimprovement`,
      ],
    };

    const templates = captionTemplates[style] || captionTemplates[VideoStyle.BEFORE_AFTER];
    return templates[Math.floor(Math.random() * templates.length)];
  }
}
