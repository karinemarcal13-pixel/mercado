import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { PdvService } from './pdv.service';

@Controller('api/pdv')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class PdvController {
  constructor(private readonly pdvService: PdvService) {}

  @Post('sale')
  @Roles('Administrador', 'Gerente', 'Operador de Caixa')
  createSale(@Body() payload: any) {
    return this.pdvService.createSale(payload);
  }

  @Post('sale/sync')
  @Roles('Administrador', 'Gerente')
  syncSale(@Body() payload: any) {
    return this.pdvService.syncSale(payload);
  }
}
