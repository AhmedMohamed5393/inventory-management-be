import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { InventoryService } from '../inventory.service';
import { InventoryItem } from '../schemas';
import { RedisService } from 'src/shared/services';

describe('InventoryService', () => {
  let service: InventoryService;
  let model: any;
  let saveMock: jest.Mock;
  let redisService: {
    get: jest.Mock;
    set: jest.Mock;
    del: jest.Mock;
  };

  beforeEach(async () => {
    saveMock = jest.fn();

    model = jest.fn().mockImplementation((dto) => ({
      ...dto,
      save: saveMock,
    }));

    model.find = jest.fn();
    model.findById = jest.fn();
    model.findByIdAndUpdate = jest.fn();
    model.findByIdAndDelete = jest.fn();

    redisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        {
          provide: getModelToken(InventoryItem.name),
          useValue: model,
        },
        {
          provide: RedisService,
          useValue: redisService,
        },
      ],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // CREATE
  it('should create item', async () => {
    const dto = { name: 'Test', quantity: 5 };
    saveMock.mockResolvedValue({ ...dto, _id: '1', id: '1' });

    const result = await service.create(dto as any);

    expect(result.name).toBe('Test');
    expect(redisService.del).toHaveBeenCalledWith('inventory:all');
    expect(redisService.set).toHaveBeenCalledWith(
      'inventory:item:1',
      expect.objectContaining({ _id: '1' }),
    );
  });

  // FIND ALL
  it('should return all items from cache', async () => {
    const items = [{ _id: '1' }];
    redisService.get.mockResolvedValue(items);

    const result = await service.findAll();

    expect(result).toEqual(items);
    expect(model.find).not.toHaveBeenCalled();
  });

  it('should return all items', async () => {
    const items = [{ _id: '1' }];
    redisService.get.mockResolvedValue(undefined);
    jest.spyOn(model, 'find').mockReturnValue({
      exec: jest.fn().mockResolvedValue(items),
    });

    const result = await service.findAll();

    expect(result).toEqual(items);
    expect(redisService.set).toHaveBeenCalledWith('inventory:all', items);
  });

  // FIND ONE
  it('should return one item from cache', async () => {
    const item = { _id: '1' };
    redisService.get.mockResolvedValue(item);

    const result = await service.findOne('1');

    expect(result).toEqual(item);
    expect(model.findById).not.toHaveBeenCalled();
  });

  it('should return one item', async () => {
    const item = { _id: '1' };
    redisService.get.mockResolvedValue(undefined);
    jest.spyOn(model, 'findById').mockReturnValue({
      exec: jest.fn().mockResolvedValue(item),
    });

    const result = await service.findOne('1');

    expect(result).toEqual(item);
    expect(redisService.set).toHaveBeenCalledWith('inventory:item:1', item);
  });

  it('should throw if not found', async () => {
    redisService.get.mockResolvedValue(undefined);
    jest.spyOn(model, 'findById').mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.findOne('404')).rejects.toThrow(NotFoundException);
  });

  // UPDATE
  it('should update item', async () => {
    const updated = { _id: '1', quantity: 50 };
    jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
      exec: jest.fn().mockResolvedValue(updated),
    });

    const result = await service.update('1', { quantity: 50 } as any);

    expect(result).toEqual(updated);
    expect(redisService.del).toHaveBeenCalledWith('inventory:all');
    expect(redisService.set).toHaveBeenCalledWith('inventory:item:1', updated);
  });

  it('should throw if update not found', async () => {
    jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.update('404', { quantity: 10 } as any),
    ).rejects.toThrow(NotFoundException);
  });

  // DELETE
  it('should delete item', async () => {
    jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: '1' }),
    });

    await service.remove('1');

    expect(redisService.del).toHaveBeenCalledWith('inventory:all');
    expect(redisService.del).toHaveBeenCalledWith('inventory:item:1');
  });

  it('should throw if delete not found', async () => {
    jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.remove('404')).rejects.toThrow(NotFoundException);
  });
});
