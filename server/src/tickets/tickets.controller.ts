import { Body, Controller, Get, Param, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private svc: TicketsService) {}

  @Get()
  async list(@Req() req: any) {
    return this.svc.list(req.user);
  }

  @Get(':id')
  async get(@Param('id') id: string, @Req() req: any) {
    return this.svc.findOne(id, req.user);
  }

  @Post()
  async create(@Body() dto: CreateTicketDto, @Req() req: any, @Query('ownerId') ownerId?: string) {
    return this.svc.create(dto, req.user, ownerId);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateTicketDto, @Req() req: any) {
    return this.svc.update(id, dto, req.user);
  }

  @Patch(':id/close')
  async close(@Param('id') id: string, @Req() req: any) {
    return this.svc.close(id, req.user);
  }

  @Patch(':id/renew')
  async renew(@Param('id') id: string, @Req() req: any) {
    return this.svc.renew(id, req.user);
  }

  @Roles('admin')
  @Post('import')
  async import(@Req() req: any) {
    return this.svc.importFromFile(req.user);
  }
}
