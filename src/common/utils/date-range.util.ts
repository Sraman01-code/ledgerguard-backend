import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

type DateRangeInput = {
  startDate?: string;
  endDate?: string;
};

export function buildDateRangeFilter(filters: DateRangeInput): Prisma.DateTimeFilter | undefined {
  const transactionDate: Prisma.DateTimeFilter = {};

  if (filters.startDate) {
    transactionDate.gte = new Date(filters.startDate);
  }

  if (filters.endDate) {
    transactionDate.lte = new Date(filters.endDate);
  }

  if (transactionDate.gte && transactionDate.lte && transactionDate.gte > transactionDate.lte) {
    throw new BadRequestException('startDate must be earlier than or equal to endDate.');
  }

  return transactionDate.gte || transactionDate.lte ? transactionDate : undefined;
}
