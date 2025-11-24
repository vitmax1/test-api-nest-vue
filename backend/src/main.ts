import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Item } from './items/entities/item.entity';
import { Repository } from 'typeorm';
import { HttpExceptionFilter } from './http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter()); 
  await app.init();

  // Сидинг — только если таблица пустая
  const itemRepo: Repository<Item> = app.get(getRepositoryToken(Item));
  const count = await itemRepo.count();
  if (count === 0) {
    Logger.log('🌱 Seeding 50,000 items...', 'Bootstrap');
    const items = Array.from({ length: 50000 }, (_, i) => ({
      name: `Item ${i + 1}`,
    }));
    await itemRepo.save(items, { chunk: 1000 });
    Logger.log('✅ Seeding complete', 'Bootstrap');
  }

  await app.listen(3000);
  Logger.log('🚀 Server running on http://localhost:3000', 'Bootstrap');
}
bootstrap();
