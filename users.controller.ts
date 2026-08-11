import { Controller, Get, Param, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UsersService } from './users.service';

@Controller('api/users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('tenant/:tenantId')
  @Roles('Administrador', 'Gerente')
  async listByTenant(@Param('tenantId') tenantId: string) {
    return this.usersService.listByTenant(tenantId);
  }

  @Post()
  @Roles('Administrador')
  async create(@Body() payload: any, @Req() req: any) {
    const tenantId = req.tenantId || payload.tenantId;
    return this.usersService.create({ ...payload, tenantId });
  }
}
