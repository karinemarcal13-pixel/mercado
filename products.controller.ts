import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ProductsService } from './products.service';

@Controller('api/products')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles('Administrador', 'Gerente', 'Estoquista')
  create(@Body() payload: Partial<any>, @Req() req: any) {
    const tenantId = req.tenantId || payload.tenantId;
    return this.productsService.create({ ...payload, tenantId });
  }

  @Get('tenant/:tenantId')
  @Roles('Administrador', 'Gerente', 'Estoquista')
  listByTenant(@Param('tenantId') tenantId: string) {
    return this.productsService.listByTenant(tenantId);
  }
}
