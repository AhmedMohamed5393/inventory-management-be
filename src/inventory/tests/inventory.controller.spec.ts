import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CreateInventoryItemDto, UpdateInventoryItemDto } from '../dto';
import { InventoryController } from '../inventory.controller';
import { InventoryService } from '../inventory.service';
import { SuccessClass } from 'src/shared/classes';

describe('InventoryController', () => {
  let controller: InventoryController;
  let service: InventoryService;

  const mockItem = {
    _id: 'item-id',
    name: 'Test Item',
    sku: 'SKU-001',
    quantity: 10,
    price: 100,
    description: 'Test Description',
    createdAt: new Date(),
  };

  const mockService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryController],
      providers: [
        {
          provide: InventoryService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<InventoryController>(InventoryController);
    service = module.get<InventoryService>(InventoryService);
    jest.clearAllMocks();
  });

  // =========================
  // findAll
  // =========================
  describe('findAll', () => {
    it('should return all items wrapped in SuccessClass', async () => {
      jest.spyOn(service, 'findAll').mockResolvedValue([mockItem]);

      const result = await controller.findAll();

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.data).toEqual([mockItem]);
    });
  });

  // =========================
  // findOne
  // =========================
  describe('findOne', () => {
    it('should return item wrapped in SuccessClass', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockItem);

      const result = await controller.findOne('item-id');

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.data).toEqual(mockItem);
    });

    it('should propagate NotFoundException', async () => {
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      await expect(controller.findOne('wrong-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // =========================
  // create
  // =========================
  describe('create', () => {
    it('should create item and return SuccessClass', async () => {
      const dto: CreateInventoryItemDto = {
        name: 'New Item',
        sku: 'SKU-002',
        quantity: 5,
        price: 50,
        description: 'Desc',
      };
      const createdItem = { ...dto, _id: 'new-id', createdAt: new Date() };
      jest.spyOn(service, 'create').mockResolvedValue(createdItem);

      const result = await controller.create(dto);

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.data).toBe(createdItem);
      expect(result.message).toBe('Item created successfully');
    });
  });

  // =========================
  // update
  // =========================
  describe('update', () => {
    it('should update item and return SuccessClass', async () => {
      const dto: UpdateInventoryItemDto = { quantity: 20 };
      const updatedItem = { ...mockItem, ...dto };
      jest.spyOn(service, 'update').mockResolvedValue(updatedItem);

      const result = await controller.update('item-id', dto);

      expect(result).toBeInstanceOf(SuccessClass);
      expect(updatedItem.quantity).toBe(20);
      expect(result.message).toBe('Item updated successfully');
    });

    it('should propagate NotFoundException on update', async () => {
      const dto: UpdateInventoryItemDto = { quantity: 20 };
      jest.spyOn(service, 'update').mockRejectedValue(new NotFoundException());

      await expect(controller.update('wrong-id', dto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // =========================
  // remove
  // =========================
  describe('remove', () => {
    it('should delete item and return SuccessClass', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);

      const result = await controller.remove('item-id');

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.message).toBe('Item deleted successfully');
    });

    it('should propagate NotFoundException on remove', async () => {
      jest.spyOn(service, 'remove').mockRejectedValue(new NotFoundException());

      await expect(controller.remove('wrong-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
