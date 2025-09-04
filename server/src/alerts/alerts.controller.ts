import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alert, AlertDocument } from './alert.schema';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('alerts')
export class AlertsController {
  constructor(@InjectModel(Alert.name) private alertModel: Model<AlertDocument>) {}

  @Get()
  async list(@Req() req: any) {
    const user = req.user as { userId: string; role: 'admin'|'contractor' };
    if (user.role === 'admin') {
      return this.alertModel.find().sort({ createdAt: -1 }).limit(200).populate('ticket');
    }
    // contractor → only alerts for tickets they own
    const userId = new Types.ObjectId(user.userId);
    return this.alertModel.aggregate([
      { $lookup: { from: 'tickets', localField: 'ticket', foreignField: '_id', as: 'ticket' } },
      { $unwind: '$ticket' },
      { $match: { 'ticket.owner': userId } },
      { $sort: { createdAt: -1 } },
      { $limit: 200 }
    ]);
  }
}
