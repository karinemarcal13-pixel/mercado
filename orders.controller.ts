import {
  Body, Controller, Get, Param, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { IsEnum, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { Role } from '../users/user.entity';
import { OrderStatus, PaymentMethod } from './order.entity';
import { OrdersService } from './orders.service';

class ItemDto {
  @IsInt() @Min(1)
  productId!: number;

  @IsInt() @Min(1)
  quantity!: number;
}

class CreateOrderDto {
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items!: ItemDto[];

  @IsString()
  deliveryAddress!: string;

  @IsOptional() @IsString()
  neighborhood?: string;

  @IsOptional() @IsString()
  city?: string;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsOptional() @IsString()
  notes?: string;
}

class StatusDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Post()
  @Roles(Role.CLIENT)
  create(@Req() req: any, @Body() dto: CreateOrderDto) {
    return this.service.create({ ...dto, customerId: req.user.sub });
  }

  @Get('mine')
  @Roles(Role.CLIENT)
  mine(@Req() req: any) {
    return this.service.findMine(req.user.sub);
  }

  @Get()
  @Roles(Role.EMPLOYEE, Role.MANAGER)
  all() {
    return this.service.findAll();
  }

  @Patch(':id/status')
  @Roles(Role.EMPLOYEE, Role.MANAGER)
  status(@Param('id') id: string, @Body() dto: StatusDto) {
    return this.service.updateStatus(Number(id), dto.status);
  }

  @Get(':id')
  @Roles(Role.CLIENT, Role.EMPLOYEE, Role.MANAGER)
  one(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }
}