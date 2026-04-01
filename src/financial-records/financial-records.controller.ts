import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateFinancialRecordDto } from './dto/create-financial-record.dto';
import { FilterFinancialRecordsDto } from './dto/filter-financial-records.dto';
import { UpdateFinancialRecordDto } from './dto/update-financial-record.dto';
import { FinancialRecordsService } from './financial-records.service';

type AuthenticatedRequest = Request & { user: JwtPayload };

@ApiTags('Financial Records')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('financial-records')
export class FinancialRecordsController {
  constructor(private readonly financialRecordsService: FinancialRecordsService) {}

  @Get()
  @Roles(Role.ANALYST, Role.ADMIN)
  @ApiOperation({ summary: 'List financial records with optional filters' })
  findAll(@Query() filters: FilterFinancialRecordsDto) {
    return this.financialRecordsService.findAll(filters);
  }

  @Get(':id')
  @Roles(Role.ANALYST, Role.ADMIN)
  @ApiOperation({ summary: 'Get a single financial record' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.financialRecordsService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a financial record' })
  create(
    @Body() createFinancialRecordDto: CreateFinancialRecordDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.financialRecordsService.create(createFinancialRecordDto, request.user.sub);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a financial record' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFinancialRecordDto: UpdateFinancialRecordDto,
  ) {
    return this.financialRecordsService.update(id, updateFinancialRecordDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a financial record' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.financialRecordsService.remove(id);
  }
}
