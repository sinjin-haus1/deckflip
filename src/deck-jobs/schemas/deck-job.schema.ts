import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum JobType {
  BUILD = 'BUILD',
  REBUILD = 'REBUILD',
  REPAIR = 'REPAIR',
  RESURFACE = 'RESURFACE',
  ADD_ON = 'ADD_ON',
  CUSTOM_DESIGN = 'CUSTOM_DESIGN',
}

export enum DeckMaterial {
  COMPOSITE = 'COMPOSITE',
  PRESSURE_TREATED = 'PRESSURE_TREATED',
  CEDAR = 'CEDAR',
  IPEX = 'IPEX',
  PVC = 'PVC',
  METAL = 'METAL',
}

export enum DeckStyle {
  SMALL_PATIO = 'SMALL_PATIO',
  TWO_TIER = 'TWO_TIER',
  MULTI_LEVEL = 'MULTI_LEVEL',
  WRAPAROUND = 'WRAPAROUND',
  COVERED = 'COVERED',
  COMMERCIAL = 'COMMERCIAL',
}

registerEnumType(JobType, { name: 'JobType' });
registerEnumType(DeckMaterial, { name: 'DeckMaterial' });
registerEnumType(DeckStyle, { name: 'DeckStyle' });

export type DeckJobDocument = DeckJob & Document;

@ObjectType()
@Schema({ timestamps: true })
export class DeckJob {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ type: Types.ObjectId, ref: 'Account', required: true })
  accountId: string;

  @Field({ nullable: true })
  @Prop()
  beforeImageUrl: string;

  @Field({ nullable: true })
  @Prop()
  afterImageUrl: string;

  @Field(() => JobType)
  @Prop({ required: true, enum: JobType })
  jobType: JobType;

  @Field(() => DeckMaterial)
  @Prop({ required: true, enum: DeckMaterial })
  deckMaterial: DeckMaterial;

  @Field(() => DeckStyle)
  @Prop({ required: true, enum: DeckStyle })
  deckStyle: DeckStyle;

  @Field({ nullable: true })
  @Prop()
  description: string;

  @Field({ nullable: true })
  @Prop()
  location: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const DeckJobSchema = SchemaFactory.createForClass(DeckJob);
