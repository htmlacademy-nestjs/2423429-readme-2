import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { FileRepository } from './file.repository';
import { CreateFileDto } from './dto/create-file.dto';
import { FileEntity } from './file.entity';

@Injectable()
export class FileService {
  constructor(
    private readonly fileRepository: FileRepository
  ) {}

  public async create(dto: CreateFileDto): Promise<FileEntity> {
    const file = new FileEntity({
      ...dto,
      createdAt: new Date(),
    });
    return this.fileRepository.save(file);
  }

  public async upload(file: Express.Multer.File): Promise<FileEntity> {
    const extension = file.mimetype === 'image/png' ? 'png' : 'jpg';
    const savedFileName = `${randomUUID()}.${extension}`;
    const uploadsDir = resolve(process.cwd(), 'apps/file/uploads');

    await mkdir(uploadsDir, { recursive: true });
    await writeFile(resolve(uploadsDir, savedFileName), file.buffer);

    const newFile = new FileEntity({
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      path: `/static/${savedFileName}`,
      createdAt: new Date(),
    });
    return this.fileRepository.save(newFile);
  }

  public async findAll(): Promise<FileEntity[]> {
    return this.fileRepository.findAll();
  }

  public async findById(id: string): Promise<FileEntity> {
    const existFile = await this.fileRepository.findById(id);
    if (!existFile) {
      throw new NotFoundException(`File with id ${id} not found`);
    }
    return existFile;
  }
}
