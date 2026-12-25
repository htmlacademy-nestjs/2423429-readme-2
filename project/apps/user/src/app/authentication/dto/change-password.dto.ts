import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ description: 'Current user password', example: '123456' })
  @IsString()
  public currentPassword: string;

  @ApiProperty({ description: 'New user password', example: '1234567' })
  @IsString()
  @Length(6, 12)
  public newPassword: string;
}
