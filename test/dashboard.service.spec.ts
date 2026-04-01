import { Prisma } from '@prisma/client';
import { DashboardService } from '../src/dashboard/dashboard.service';

describe('DashboardService', () => {
  it('calculates summary totals and category totals correctly', async () => {
    const prisma = {
      financialRecord: {
        aggregate: jest
          .fn()
          .mockResolvedValueOnce({
            _sum: { amount: new Prisma.Decimal('8000.00') },
          })
          .mockResolvedValueOnce({
            _sum: { amount: new Prisma.Decimal('2500.50') },
          }),
        groupBy: jest.fn().mockResolvedValue([
          {
            category: 'freelance',
            type: 'income',
            _sum: { amount: new Prisma.Decimal('1000.00') },
          },
          {
            category: 'rent',
            type: 'expense',
            _sum: { amount: new Prisma.Decimal('1800.00') },
          },
          {
            category: 'salary',
            type: 'income',
            _sum: { amount: new Prisma.Decimal('7000.00') },
          },
          {
            category: 'utilities',
            type: 'expense',
            _sum: { amount: new Prisma.Decimal('700.50') },
          },
        ]),
      },
    };

    const service = new DashboardService(prisma as never);

    await expect(
      service.getSummary({
        startDate: '2026-01-01T00:00:00.000Z',
        endDate: '2026-03-31T23:59:59.999Z',
      }),
    ).resolves.toEqual({
      totalIncome: '8000.00',
      totalExpense: '2500.50',
      netBalance: '5499.50',
      categoryTotals: [
        {
          category: 'freelance',
          income: '1000.00',
          expense: '0.00',
          net: '1000.00',
        },
        {
          category: 'rent',
          income: '0.00',
          expense: '1800.00',
          net: '-1800.00',
        },
        {
          category: 'salary',
          income: '7000.00',
          expense: '0.00',
          net: '7000.00',
        },
        {
          category: 'utilities',
          income: '0.00',
          expense: '700.50',
          net: '-700.50',
        },
      ],
    });

    expect(prisma.financialRecord.aggregate).toHaveBeenCalledTimes(2);
    expect(prisma.financialRecord.groupBy).toHaveBeenCalledTimes(1);
  });
});
