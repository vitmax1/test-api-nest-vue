import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Item } from './entities/item.entity'; // ← важно: правильный путь!
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Item]), // ← ЭТО ОБЯЗАТЕЛЬНО
  ],
  controllers: [ItemsController],
  providers: [ItemsService],
})
export class ItemsModule {}
