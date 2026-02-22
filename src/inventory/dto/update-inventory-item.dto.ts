import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { CreateInventoryItemDto } from './create-inventory-item.dto';

export class UpdateInventoryItemDto extends PartialType(
  CreateInventoryItemDto,
) {
  @ApiProperty({
    description: 'All fields are optional for PATCH/PUT updates',
  })
  declare name?: string;

  @ApiProperty()
  declare sku?: string;

  @ApiProperty()
  declare quantity?: number;

  @ApiProperty()
  declare price?: number;

  @ApiProperty()
  declare description?: string;
}
