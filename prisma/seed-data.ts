import { PrismaClient, RecordType, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

type SeedPrismaClient = Pick<
  PrismaClient,
  'user' | 'financialRecord'
>;

export async function seedDatabase(prisma: SeedPrismaClient) {
  const passwordMap = {
    [Role.admin]: 'Admin123!',
    [Role.analyst]: 'Analyst123!',
    [Role.viewer]: 'Viewer123!',
  };

  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all(
    [
      {
        email: 'admin@ledgerguard.local',
        fullName: 'System Admin',
        role: Role.admin,
        isActive: true,
      },
      {
        email: 'analyst@ledgerguard.local',
        fullName: 'Finance Analyst',
        role: Role.analyst,
        isActive: true,
      },
      {
        email: 'viewer@ledgerguard.local',
        fullName: 'Executive Viewer',
        role: Role.viewer,
        isActive: true,
      },
      {
        email: 'inactive.viewer@ledgerguard.local',
        fullName: 'Inactive Viewer',
        role: Role.viewer,
        isActive: false,
      },
    ].map(async (user) => {
      const passwordHash = await bcrypt.hash(passwordMap[user.role], 10);
      return prisma.user.create({
        data: {
          ...user,
          passwordHash,
        },
      });
    }),
  );

  await prisma.financialRecord.createMany({
    data: [
      {
        type: RecordType.income,
        category: 'salary',
        amount: '5500.00',
        description: 'January salary',
        transactionDate: new Date('2026-01-02T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'rent',
        amount: '1800.00',
        description: 'January rent',
        transactionDate: new Date('2026-01-03T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'groceries',
        amount: '320.50',
        description: 'Weekly groceries',
        transactionDate: new Date('2026-01-08T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.expense,
        category: 'transport',
        amount: '95.75',
        description: 'Metro card top-up',
        transactionDate: new Date('2026-01-10T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.income,
        category: 'freelance',
        amount: '1400.00',
        description: 'Consulting invoice',
        transactionDate: new Date('2026-01-15T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'utilities',
        amount: '210.25',
        description: 'Electricity and water',
        transactionDate: new Date('2026-01-18T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.income,
        category: 'salary',
        amount: '5500.00',
        description: 'February salary',
        transactionDate: new Date('2026-02-02T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'rent',
        amount: '1800.00',
        description: 'February rent',
        transactionDate: new Date('2026-02-03T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'groceries',
        amount: '342.10',
        description: 'Monthly groceries',
        transactionDate: new Date('2026-02-07T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.expense,
        category: 'transport',
        amount: '110.00',
        description: 'Cab rides',
        transactionDate: new Date('2026-02-09T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.income,
        category: 'investment',
        amount: '620.00',
        description: 'Dividend payout',
        transactionDate: new Date('2026-02-15T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'utilities',
        amount: '198.40',
        description: 'Internet and power',
        transactionDate: new Date('2026-02-19T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.income,
        category: 'salary',
        amount: '5600.00',
        description: 'March salary',
        transactionDate: new Date('2026-03-02T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'rent',
        amount: '1800.00',
        description: 'March rent',
        transactionDate: new Date('2026-03-03T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'groceries',
        amount: '358.35',
        description: 'March groceries',
        transactionDate: new Date('2026-03-09T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.expense,
        category: 'transport',
        amount: '88.20',
        description: 'Fuel reimbursement',
        transactionDate: new Date('2026-03-13T09:00:00.000Z'),
        createdById: users[1].id,
      },
      {
        type: RecordType.income,
        category: 'freelance',
        amount: '900.00',
        description: 'Design retainer',
        transactionDate: new Date('2026-03-17T09:00:00.000Z'),
        createdById: users[0].id,
      },
      {
        type: RecordType.expense,
        category: 'software',
        amount: '79.99',
        description: 'Subscription renewal',
        transactionDate: new Date('2026-03-22T09:00:00.000Z'),
        createdById: users[1].id,
      },
    ],
  });
}
