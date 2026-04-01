import { ApiProperty } from '@nestjs/swagger';
import { RecordType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFinancialRecordDto {
  @ApiProperty({ enum: RecordType, example: RecordType.income })
  @IsEnum(RecordType)
  type!: RecordType;

  @ApiProperty({ example: 'salary' })
  @IsString()
  @MaxLength(100)
  category!: string;

  @ApiProperty({ example: 5500 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount!: number;

  @ApiProperty({ example: 'Monthly salary payout', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiProperty({ example: '2026-03-17T09:00:00.000Z' })
  @Type(() => Date)
  @IsDate()
  transactionDate!: Date;
}
