import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DeckJob, DeckJobDocument } from './schemas/deck-job.schema';
import { CreateDeckJobInput } from './dto/create-deck-job.input';

@Injectable()
export class DeckJobsService {
  constructor(
    @InjectModel(DeckJob.name) private deckJobModel: Model<DeckJobDocument>,
  ) {}

  async create(input: CreateDeckJobInput, accountId: string): Promise<DeckJob> {
    const job = new this.deckJobModel({
      ...input,
      accountId: accountId,
    });
    return job.save();
  }

  async findAllByAccount(accountId: string): Promise<DeckJob[]> {
    return this.deckJobModel
      .find({ accountId: accountId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<DeckJob> {
    const result: any = await this.deckJobModel.findById(id).exec();
    return result;
  }
}
