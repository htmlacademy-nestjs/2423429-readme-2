import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ description: 'Current password', example: '123456' })
  @IsString()
  public currentPassword: string;

  @ApiProperty({ description: 'New password (6-12 chars)', example: '654321' })
  @IsString()
  @Length(6, 12)
  public newPassword: string;
}
