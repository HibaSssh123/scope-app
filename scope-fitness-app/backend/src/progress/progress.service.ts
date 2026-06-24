import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddMeasurementDto, AddPhotoDto, AddWeightDto } from './dto/progress.dto';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  addWeight(userId: string, dto: AddWeightDto) {
    return this.prisma.progressWeight.create({ data: { userId, weightKg: dto.weightKg, notes: dto.notes, logDate: dto.logDate ? new Date(dto.logDate) : new Date() } });
  }

  weights(userId: string) { return this.prisma.progressWeight.findMany({ where: { userId }, orderBy: { logDate: 'asc' } }); }

  addPhoto(userId: string, dto: AddPhotoDto) {
    return this.prisma.progressPhoto.create({ data: { userId, imageUrl: dto.imageUrl, caption: dto.caption, logDate: dto.logDate ? new Date(dto.logDate) : new Date() } });
  }

  photos(userId: string) { return this.prisma.progressPhoto.findMany({ where: { userId }, orderBy: { logDate: 'desc' } }); }

  addMeasurement(userId: string, dto: AddMeasurementDto) {
    return this.prisma.bodyMeasurement.create({ data: { userId, ...dto, logDate: dto.logDate ? new Date(dto.logDate) : new Date() } });
  }
}
