import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DeckJobsService } from './deck-jobs.service';
import { DeckJobsResolver } from './deck-jobs.resolver';
import { DeckJob, DeckJobSchema } from './schemas/deck-job.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: DeckJob.name, schema: DeckJobSchema }]),
  ],
  providers: [DeckJobsService, DeckJobsResolver],
  exports: [DeckJobsService],
})
export class DeckJobsModule {}