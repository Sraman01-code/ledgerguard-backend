import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { DashboardDateRangeDto } from './dashboard-date-range.dto';

export class RecentActivityQueryDto extends DashboardDateRangeDto {
  @ApiPropertyOptional({ example: 5, default: 5, maximum: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number = 5;
}
