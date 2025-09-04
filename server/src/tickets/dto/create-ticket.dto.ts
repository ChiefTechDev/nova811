import { IsDateString, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTicketDto {
  @IsString()
	@MinLength(3)
	ticketNumber!: string;

  @IsString()
	organization!: string;

  @IsEnum(['Open', 'Closed', 'Expired'])
	status!: 'Open' | 'Closed' | 'Expired';

  @IsDateString()
	createdAt!: string;

  @IsDateString()
	expiresAt!: string;

  @IsString()
	location!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  // owner derived from token (contractor) or body (admin), handled in service
}
