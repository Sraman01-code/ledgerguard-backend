import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { DashboardDateRangeDto } from './dto/dashboard-date-range.dto';
import { DashboardSummaryResponseDto } from './dto/dashboard-summary-response.dto';
import { RecentActivityQueryDto } from './dto/recent-activity-query.dto';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.VIEWER, Role.ANALYST, Role.ADMIN)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get dashboard summary totals' })
  @ApiOkResponse({ type: DashboardSummaryResponseDto })
  getSummary(@Query() filters: DashboardDateRangeDto) {
    return this.dashboardService.getSummary(filters);
  }

  @Get('monthly-trends')
  @ApiOperation({ summary: 'Get monthly income, expense, and net trends' })
  getMonthlyTrends(@Query() filters: DashboardDateRangeDto) {
    return this.dashboardService.getMonthlyTrends(filters);
  }

  @Get('recent-activity')
  @ApiOperation({ summary: 'Get recent financial activity' })
  getRecentActivity(@Query() filters: RecentActivityQueryDto) {
    return this.dashboardService.getRecentActivity(filters);
  }
}
