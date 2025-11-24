import { Type } from 'class-transformer';
import { IsInt, Min, Max, IsOptional } from 'class-validator';

export class GetItemsQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit: number = 100;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  offset?: number; // ← оставим для совместимости (временно)

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  afterId?: number; // ← новый параметр
}