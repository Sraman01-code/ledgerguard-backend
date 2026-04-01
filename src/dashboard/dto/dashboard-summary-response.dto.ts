import { ApiProperty } from '@nestjs/swagger';

class CategoryTotalDto {
  @ApiProperty()
  category!: string;

  @ApiProperty()
  income!: string;

  @ApiProperty()
  expense!: string;

  @ApiProperty()
  net!: string;
}

export class DashboardSummaryResponseDto {
  @ApiProperty()
  totalIncome!: string;

  @ApiProperty()
  totalExpense!: string;

  @ApiProperty()
  netBalance!: string;

  @ApiProperty({ type: [CategoryTotalDto] })
  categoryTotals!: CategoryTotalDto[];
}
