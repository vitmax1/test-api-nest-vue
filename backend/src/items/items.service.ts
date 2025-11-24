import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './entities/item.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
  ) {}

  async findAll(limit: number, offset?: number, afterId?: number) {
    // ✅ Приоритет: курсорная пагинация
    if (afterId !== undefined) {
      return this.itemsRepository
        .createQueryBuilder('item')
        .where('item.id > :afterId', { afterId })
        .orderBy('item.id', 'ASC')
        .limit(limit)
        .getMany();
    }

    // 💡 Резерв: OFFSET (для совместимости)
    return this.itemsRepository.find({
      order: { createdAt: 'DESC' },
      skip: offset,
      take: limit,
    });
  }
}
