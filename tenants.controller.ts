import { Controller, Get, Post, Body } from '@nestjs/common';
import { TenantsService } from './tenants.service';

@Controller('api/tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  create(@Body() payload: Partial<any>) {
    return this.tenantsService.create(payload);
  }

  @Get()
  list() {
    return this.tenantsService.list();
  }
}
