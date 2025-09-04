import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Alert, AlertDocument } from './alert.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class AlertsService {
  constructor(@InjectModel(Alert.name) private model: Model<AlertDocument>) {}

  async log(type: Alert['type'], ticketId: Types.ObjectId, message?: string) {
    // eslint-disable-next-line no-console
    console.log(`[ALERT] ${type.toUpperCase()} - ${ticketId.toString()} ${message ?? ''}`);
    return this.model.create({ type, ticket: ticketId, message });
  }
}
