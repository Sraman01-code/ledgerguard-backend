import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildDateRangeFilter } from '../common/utils/date-range.util';
import { PrismaService } from '../prisma/prisma.service';
import { toDecimal, toDecimalString } from '../common/utils/decimal.util';
import { DashboardDateRangeDto } from './dto/dashboard-date-range.dto';
import { RecentActivityQueryDto } from './dto/recent-activity-query.dto';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(filters: DashboardDateRangeDto) {
    const where = this.buildWhere(filters);

    const [incomeTotals, expenseTotals, categoryRows] = await Promise.all([
      this.prisma.financialRecord.aggregate({
        where: { ...where, type: 'income' },
        _sum: { amount: true },
      }),
      this.prisma.financialRecord.aggregate({
        where: { ...where, type: 'expense' },
        _sum: { amount: true },
      }),
      this.prisma.financialRecord.groupBy({
        by: ['category', 'type'],
        where,
        _sum: { amount: true },
        orderBy: [{ category: 'asc' }, { type: 'asc' }],
      }),
    ]);

    const totalIncome = toDecimal(incomeTotals._sum.amount);
    const totalExpense = toDecimal(expenseTotals._sum.amount);
    const netBalance = totalIncome.minus(totalExpense);

    const categoryTotalsMap = new Map<
      string,
      { category: string; income: Prisma.Decimal; expense: Prisma.Decimal; net: Prisma.Decimal }
    >();

    for (const row of categoryRows) {
      const current =
        categoryTotalsMap.get(row.category) ?? {
          category: row.category,
          income: new Prisma.Decimal(0),
          expense: new Prisma.Decimal(0),
          net: new Prisma.Decimal(0),
        };
      const amount = toDecimal(row._sum.amount);

      if (row.type === 'income') {
        current.income = current.income.plus(amount);
      } else {
        current.expense = current.expense.plus(amount);
      }

      current.net = current.income.minus(current.expense);
      categoryTotalsMap.set(row.category, current);
    }

    return {
      totalIncome: toDecimalString(totalIncome),
      totalExpense: toDecimalString(totalExpense),
      netBalance: toDecimalString(netBalance),
      categoryTotals: Array.from(categoryTotalsMap.values()).map((item) => ({
        category: item.category,
        income: toDecimalString(item.income),
        expense: toDecimalString(item.expense),
        net: toDecimalString(item.net),
      })),
    };
  }

  async getMonthlyTrends(filters: DashboardDateRangeDto) {
    const records = await this.prisma.financialRecord.findMany({
      where: this.buildWhere(filters),
      orderBy: [{ transactionDate: 'asc' }, { id: 'asc' }],
      select: {
        type: true,
        amount: true,
        transactionDate: true,
      },
    });

    const trendsMap = new Map<
      string,
      { month: string; income: Prisma.Decimal; expense: Prisma.Decimal; net: Prisma.Decimal }
    >();

    for (const record of records) {
      const month = record.transactionDate.toISOString().slice(0, 7);
      const current =
        trendsMap.get(month) ?? {
          month,
          income: new Prisma.Decimal(0),
          expense: new Prisma.Decimal(0),
          net: new Prisma.Decimal(0),
        };

      if (record.type === 'income') {
        current.income = current.income.plus(record.amount);
      } else {
        current.expense = current.expense.plus(record.amount);
      }

      current.net = current.income.minus(current.expense);
      trendsMap.set(month, current);
    }

    return Array.from(trendsMap.values()).map((item) => ({
      month: item.month,
      income: toDecimalString(item.income),
      expense: toDecimalString(item.expense),
      net: toDecimalString(item.net),
    }));
  }

  async getRecentActivity(filters: RecentActivityQueryDto) {
    const records = await this.prisma.financialRecord.findMany({
      where: this.buildWhere(filters),
      take: filters.limit ?? 5,
      orderBy: [{ transactionDate: 'desc' }, { id: 'desc' }],
      include: {
        createdBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return records.map((record) => ({
      ...record,
      amount: toDecimalString(record.amount),
    }));
  }

  private buildWhere(filters: DashboardDateRangeDto): Prisma.FinancialRecordWhereInput {
    return {
      transactionDate: buildDateRangeFilter(filters),
    };
  }
}
