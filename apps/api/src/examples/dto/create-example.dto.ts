import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateExampleDto {
  @ApiProperty({ example: 'Automate deployment' })
  @IsString()
  @Length(1, 120)
  title!: string;

  @ApiPropertyOptional({ example: 'Demonstrate the CRUD integration.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description = '';
}
