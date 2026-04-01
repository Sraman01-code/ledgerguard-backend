import { ForbiddenException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { id: 'asc' },
      select: this.userSelection,
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: this.userSelection,
    });
  }

  async create(createUserDto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(createUserDto.password, 10);

    return this.prisma.user.create({
      data: {
        email: this.normalizeEmail(createUserDto.email),
        fullName: createUserDto.fullName,
        role: createUserDto.role,
        isActive: createUserDto.isActive ?? true,
        passwordHash,
      },
      select: this.userSelection,
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto, actorUserId: number) {
    if (id === actorUserId && updateUserDto.isActive === false) {
      throw new ForbiddenException('Admin cannot deactivate their own account.');
    }

    if (id === actorUserId && updateUserDto.role && updateUserDto.role !== 'admin') {
      throw new ForbiddenException('Admin cannot change their own role.');
    }

    const data: Prisma.UserUpdateInput = {
      email: updateUserDto.email ? this.normalizeEmail(updateUserDto.email) : undefined,
      fullName: updateUserDto.fullName,
      role: updateUserDto.role,
      isActive: updateUserDto.isActive,
    };

    if (updateUserDto.password) {
      data.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: this.userSelection,
    });
  }

  async remove(id: number, actorUserId: number) {
    if (id === actorUserId) {
      throw new ForbiddenException('Admin cannot delete their own account.');
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'User deleted successfully.' };
  }

  private readonly userSelection = {
    id: true,
    email: true,
    fullName: true,
    role: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
  } satisfies Prisma.UserSelect;

  private normalizeEmail(email: string) {
    return email.toLowerCase();
  }
}
