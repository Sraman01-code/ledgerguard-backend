import { Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { buildDateRangeFilter } from '../common/utils/date-range.util';
import { PrismaService } from '../prisma/prisma.service';
import { toDecimalString } from '../common/utils/decimal.util';
import { CreateFinancialRecordDto } from './dto/create-financial-record.dto';
import { FilterFinancialRecordsDto } from './dto/filter-financial-records.dto';
import { UpdateFinancialRecordDto } from './dto/update-financial-record.dto';

@Injectable()
export class FinancialRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly createdByInclude = {
    createdBy: {
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    },
  } satisfies Prisma.FinancialRecordInclude;

  async findAll(filters: FilterFinancialRecordsDto) {
    const records = await this.prisma.financialRecord.findMany({
      where: this.buildWhere(filters),
      orderBy: [{ transactionDate: 'desc' }, { id: 'desc' }],
      include: this.createdByInclude,
    });

    return records.map((record) => this.serializeRecord(record));
  }

  async findOne(id: number) {
    const record = await this.prisma.financialRecord.findUniqueOrThrow({
      where: { id },
      include: this.createdByInclude,
    });

    return this.serializeRecord(record);
  }

  async create(createFinancialRecordDto: CreateFinancialRecordDto, createdById: number) {
    const record = await this.prisma.financialRecord.create({
      data: {
        type: createFinancialRecordDto.type,
        category: createFinancialRecordDto.category,
        amount: new Prisma.Decimal(createFinancialRecordDto.amount),
        description: createFinancialRecordDto.description,
        transactionDate: createFinancialRecordDto.transactionDate,
        createdById,
      },
      include: this.createdByInclude,
    });

    return this.serializeRecord(record);
  }

  async update(id: number, updateFinancialRecordDto: UpdateFinancialRecordDto) {
    const data: Prisma.FinancialRecordUpdateInput = {
      type: updateFinancialRecordDto.type,
      category: updateFinancialRecordDto.category,
      description: updateFinancialRecordDto.description,
      transactionDate: updateFinancialRecordDto.transactionDate,
    };

    if (updateFinancialRecordDto.amount !== undefined) {
      data.amount = new Prisma.Decimal(updateFinancialRecordDto.amount);
    }

    const record = await this.prisma.financialRecord.update({
      where: { id },
      data,
      include: this.createdByInclude,
    });

    return this.serializeRecord(record);
  }

  async remove(id: number) {
    await this.prisma.financialRecord.delete({
      where: { id },
    });

    return { message: 'Financial record deleted successfully.' };
  }

  private buildWhere(filters: FilterFinancialRecordsDto): Prisma.FinancialRecordWhereInput {
    return {
      type: filters.type,
      category: filters.category,
      transactionDate: buildDateRangeFilter(filters),
    };
  }

  private serializeRecord(
    record: Awaited<ReturnType<PrismaClient['financialRecord']['findUniqueOrThrow']>>,
  ) {
    return {
      ...record,
      amount: toDecimalString(record.amount),
    };
  }
}
