import { Controller, Get, Query } from '@nestjs/common';
import { ItemsService } from './items.service';
import { GetItemsQueryDto } from './dto/get-items.query.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  getItems(@Query() query: GetItemsQueryDto) {
    const { limit, offset, afterId } = query;
    return this.itemsService.findAll(limit, offset, afterId);
  }
}
