import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../users/user.schema';

export type TicketDocument = HydratedDocument<Ticket>;

@Schema({ timestamps: true })
export class Ticket {
  @Prop({ required: true, unique: true, trim: true })
	ticketNumber!: string;

  @Prop({ required: true, trim: true })
	organization!: string;

  @Prop({ required: true, enum: ['Open', 'Closed', 'Expired'], default: 'Open' })
	status!: 'Open' | 'Closed' | 'Expired';

  @Prop({ required: true })
	createdAt!: Date;

  @Prop({ required: true })
	expiresAt!: Date;

  @Prop({ required: true })
	location!: string;

  @Prop({ default: '' })
	notes!: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
	owner!: Types.ObjectId;

  @Prop({
		type: [
			{
				date: { type: Date, required: true },
				by: { type: Types.ObjectId, ref: User.name, required: true }
			}
		],
		default: []
	})
	renewals!: { date: Date; by: Types.ObjectId; }[];
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);
