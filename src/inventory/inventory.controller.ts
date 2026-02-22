import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SuccessClass } from 'src/shared/classes';
import { JwtAuthGuard } from 'src/shared/guards';
import { InventoryService } from './inventory.service';
import { CreateInventoryItemDto, UpdateInventoryItemDto } from './dto';

@ApiTags('Items')
@Controller('items')
@ApiBearerAuth('jwt')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({
    summary: 'List all inventory items',
    description: 'Retrieve all items from the inventory',
  })
  @ApiResponse({
    status: 200,
    description: 'List of inventory items',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Laptop' },
          sku: { type: 'string', example: 'SKU-001' },
          quantity: { type: 'number', example: 50 },
          price: { type: 'number', example: 999.99 },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  async findAll() {
    const data = await this.inventoryService.findAll();
    return new SuccessClass(data);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get inventory item by ID',
    description: 'Retrieve a single item by its MongoDB ID',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Item MongoDB ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Item details',
    schema: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { type: 'string' },
        sku: { type: 'string' },
        quantity: { type: 'number' },
        price: { type: 'number' },
        description: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Item not found',
  })
  async findOne(@Param('id') id: string) {
    const data = await this.inventoryService.findOne(id);
    return new SuccessClass(data);
  }

  @Post()
  @ApiOperation({
    summary: 'Create new inventory item',
    description: 'Add a new item to the inventory',
  })
  @ApiBody({
    type: CreateInventoryItemDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Item created successfully',
    schema: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { type: 'string' },
        sku: { type: 'string' },
        quantity: { type: 'number' },
        price: { type: 'number' },
        description: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request (validation error)',
  })
  @UseGuards(JwtAuthGuard)
  async create(@Body() createDto: CreateInventoryItemDto) {
    const data = await this.inventoryService.create(createDto);
    return new SuccessClass(data, 'Item created successfully');
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update inventory item',
    description: 'Update an existing item by ID',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Item MongoDB ID',
  })
  @ApiBody({
    type: UpdateInventoryItemDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Item updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Item not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request (validation error)',
  })
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateInventoryItemDto,
  ) {
    const data = await this.inventoryService.update(id, updateDto);
    return new SuccessClass(data, 'Item updated successfully');
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete inventory item',
    description: 'Remove an item from the inventory',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Item MongoDB ID',
  })
  @ApiResponse({
    status: 204,
    description: 'Item deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Item not found',
  })
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    await this.inventoryService.remove(id);
    return new SuccessClass(null, 'Item deleted successfully');
  }
}
