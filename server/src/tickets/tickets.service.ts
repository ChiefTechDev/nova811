import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, Model } from 'mongoose';
import { Ticket, TicketDocument } from './ticket.schema';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AlertsService } from '../alerts/alerts.service';
import { UsersService } from '../users/users.service';
import * as fs from 'node:fs';
import * as path from 'node:path';

type AuthUser = {
	email: string; userId: string; role: 'admin' | 'contractor'; organization?: string | null 
};

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name) private model: Model<TicketDocument>,
    private alerts: AlertsService,
    private users: UsersService
  ) {}

  private asObjectId(id: string) {
    return new Types.ObjectId(id);
  }

  async list(user: AuthUser) {
    if (user.role === 'admin') {
      return this.model.find().sort({ createdAt: -1 });
    }
    return this.model.find({ owner: this.asObjectId(user.userId) }).sort({ createdAt: -1 });
  }

  async findOne(id: string, user: AuthUser) {
    const t = await this.model.findById(id);
    if (!t) throw new NotFoundException('Ticket not found');
    if (user.role !== 'admin' && t.owner.toString() !== user.userId) {
      throw new ForbiddenException();
    }
    return t;
  }

  async create(dto: CreateTicketDto, user: AuthUser, ownerId?: string) {
    const owner = user.role === 'admin' && ownerId ? this.asObjectId(ownerId) : this.asObjectId(user.userId);
    const created = await this.model.create({
      ticketNumber: dto.ticketNumber,
      organization: dto.organization,
      status: dto.status ?? 'Open',
      createdAt: new Date(dto.createdAt),
      expiresAt: new Date(dto.expiresAt),
      location: dto.location,
      notes: dto.notes ?? '',
      owner
    });
    return created;
  }

  async update(id: string, dto: UpdateTicketDto, user: AuthUser) {
    const t = await this.findOne(id, user);
    Object.assign(t, {
      ...dto,
      createdAt: dto.createdAt ? new Date(dto.createdAt) : t.createdAt,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : t.expiresAt
    });
    await t.save();
    return t;
  }

  async close(id: string, user: AuthUser) {
    const t = await this.findOne(id, user);
    t.status = 'Closed';
    await t.save();
    return t;
  }

  async renew(id: string, user: AuthUser) {
    const t = await this.findOne(id, user);
    const by = this.asObjectId(user.userId);
    const fifteenDaysMs = 15 * 24 * 60 * 60 * 1000;
    t.expiresAt = new Date(t.expiresAt.getTime() + fifteenDaysMs);
    t.renewals.push({ date: new Date(), by });
    await t.save();
    await this.alerts.log('renewed', t._id, `Ticket renewed by ${user.email ?? user.userId}`);
    return t;
  }

  async importFromFile(user: AuthUser) {
    if (user.role !== 'admin') throw new ForbiddenException();
    const file = path.join(process.cwd(), '', 'sample_tickets.json');
    const json = JSON.parse(fs.readFileSync(file, 'utf-8')) as any[];
    for (const row of json) {
      const owner = await this.users.findByEmail(row.ownerEmail);
      if (!owner) continue;
      await this.model.updateOne(
        { ticketNumber: row.ticketNumber },
        {
          $set: {
            ticketNumber: row.ticketNumber,
            organization: row.organization,
            status: row.status ?? 'Open',
            createdAt: new Date(row.createdAt),
            expiresAt: new Date(row.expiresAt),
            location: row.location,
            notes: row.notes ?? '',
            owner: owner._id
          }
        },
        { upsert: true }
      );
    }
    return { ok: true, count: json.length };
  }

  async markExpiredAndWarn() {
    const now = new Date();
    // Mark expired
    const toExpire = await this.model.find({ status: { $ne: 'Expired' }, expiresAt: { $lte: now } });
    for (const t of toExpire) {
      t.status = 'Expired';
      await t.save();
      await this.alerts.log('expired', t._id, `Ticket ${t.ticketNumber} expired`);
    }

    // Warn <48h
    const cutoff = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const soon = await this.model.find({
      status: { $nin: ['Closed', 'Expired'] },
      expiresAt: { $gt: now, $lte: cutoff }
    });
    for (const t of soon) {
      await this.alerts.log('expiring_soon', t._id, `Ticket ${t.ticketNumber} expires by ${t.expiresAt.toISOString()}`);
    }
    return { expired: toExpire.length, warnings: soon.length };
  }
}
