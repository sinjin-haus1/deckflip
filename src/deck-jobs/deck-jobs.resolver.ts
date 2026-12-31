import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DeckJobsService } from './deck-jobs.service';
import { DeckJob } from './schemas/deck-job.schema';
import { CreateDeckJobInput } from './dto/create-deck-job.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => DeckJob)
export class DeckJobsResolver {
  constructor(private deckJobsService: DeckJobsService) {}

  @Mutation(() => DeckJob)
  @UseGuards(GqlAuthGuard)
  async createDeckJob(
    @Args('input') input: CreateDeckJobInput,
    @CurrentUser() user,
  ): Promise<DeckJob> {
    return this.deckJobsService.create(input, user._id);
  }

  @Query(() => [DeckJob])
  @UseGuards(GqlAuthGuard)
  async myDeckJobs(@CurrentUser() user): Promise<DeckJob[]> {
    return this.deckJobsService.findAllByAccount(user._id);
  }

  @Query(() => DeckJob, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async deckJob(@Args('id', { type: () => ID }) id: string): Promise<DeckJob> {
    return this.deckJobsService.findById(id);
  }
}