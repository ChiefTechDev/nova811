import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type Role = 'admin' | 'contractor';
export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
	email!: string;

  @Prop({ required: true })
	passwordHash!: string;

  @Prop({ required: true, enum: ['admin', 'contractor'], default: 'contractor' })
	role!: Role;

  @Prop({ trim: true })
  organization?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
