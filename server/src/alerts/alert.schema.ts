import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Ticket } from '../tickets/ticket.schema';

export type AlertDocument = HydratedDocument<Alert>;

@Schema({ timestamps: true })
export class Alert {
  @Prop({ required: true, enum: ['expiring_soon', 'expired', 'renewed'] })
	type!: 'expiring_soon' | 'expired' | 'renewed';

  @Prop({ type: Types.ObjectId, ref: Ticket.name, required: true })
	ticket!: Types.ObjectId;

  @Prop()
  message?: string;
}

export const AlertSchema = SchemaFactory.createForClass(Alert);
