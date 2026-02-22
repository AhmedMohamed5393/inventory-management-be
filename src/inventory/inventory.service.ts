import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RedisService } from 'src/shared/services';
import { CreateInventoryItemDto, UpdateInventoryItemDto } from './dto';
import { InventoryItem, InventoryItemDocument } from './schemas';

@Injectable()
export class InventoryService {
  private readonly allItemsCacheKey = 'inventory:all';

  constructor(
    @InjectModel(InventoryItem.name)
    private inventoryModel: Model<InventoryItemDocument>,
    private readonly redisService: RedisService,
  ) {}

  public async findAll(): Promise<InventoryItem[]> {
    const cachedItems = await this.redisService.get<InventoryItem[]>(
      this.allItemsCacheKey,
    );
    if (cachedItems) {
      return cachedItems;
    }

    const items = await this.inventoryModel.find().exec();
    await this.redisService.set(this.allItemsCacheKey, items);

    return items;
  }

  public async findOne(id: string): Promise<InventoryItem> {
    const itemCacheKey = this.getItemCacheKey(id);
    const cachedItem = await this.redisService.get<InventoryItem>(itemCacheKey);
    if (cachedItem) {
      return cachedItem;
    }

    const item = await this.inventoryModel.findById(id).exec();
    if (!item) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }

    await this.redisService.set(itemCacheKey, item);

    return item;
  }

  public async create(
    createDto: CreateInventoryItemDto,
  ): Promise<InventoryItem> {
    const created = new this.inventoryModel(createDto);
    const savedItem = await created.save();

    await this.redisService.del(this.allItemsCacheKey);
    await this.redisService.set(this.getItemCacheKey(savedItem.id), savedItem);

    return savedItem;
  }

  public async update(
    id: string,
    updateDto: UpdateInventoryItemDto,
  ): Promise<InventoryItem> {
    const updated = await this.inventoryModel
      .findByIdAndUpdate(id, updateDto, { new: true, runValidators: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }

    await this.redisService.del(this.allItemsCacheKey);
    await this.redisService.set(this.getItemCacheKey(id), updated);

    return updated;
  }

  public async remove(id: string): Promise<void> {
    const result = await this.inventoryModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }

    await this.redisService.del(this.allItemsCacheKey);
    await this.redisService.del(this.getItemCacheKey(id));
  }

  private getItemCacheKey(id: string): string {
    return `inventory:item:${id}`;
  }
}
