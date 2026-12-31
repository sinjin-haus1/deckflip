import { InputType, Field } from '@nestjs/graphql';
import { JobType, DeckMaterial, DeckStyle } from '../schemas/deck-job.schema';

@InputType()
export class CreateDeckJobInput {
  @Field({ nullable: true })
  beforeImageUrl?: string;

  @Field({ nullable: true })
  afterImageUrl?: string;

  @Field(() => JobType)
  jobType: JobType;

  @Field(() => DeckMaterial)
  deckMaterial: DeckMaterial;

  @Field(() => DeckStyle)
  deckStyle: DeckStyle;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  location?: string;
}
