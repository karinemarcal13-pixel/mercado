import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Order, OrderStatus, PaymentMethod } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';

type CreateOrderInput = {
  customerId: number;
  items: { productId: number; quantity: number }[];
  deliveryAddress: string;
  neighborhood?: string;
  city?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    @InjectRepository(OrderItem) private readonly itemsRepo: Repository<OrderItem>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
    private readonly dataSource: DataSource,
  ) {}

  async create(input: CreateOrderInput) {
    if (!input.items?.length) {
      throw new BadRequestException('O carrinho está vazio.');
    }

    return this.dataSource.transaction(async manager => {
      const productIds = input.items.map(i => i.productId);
      const products = await manager.getRepository(Product).find({
        where: { id: In(productIds), active: true },
      });

      const map = new Map(products.map(p => [p.id, p]));
      let subtotal = 0;
      const orderItems: Partial<OrderItem>[] = [];

      for (const item of input.items) {
        const product = map.get(item.productId);
        if (!product) throw new NotFoundException(`Produto ${item.productId} não encontrado.`);
        if (item.quantity < 1) throw new BadRequestException('Quantidade inválida.');
        if (product.stock < item.quantity) {
          throw new BadRequestException(`Estoque insuficiente para ${product.name}.`);
        }

        const unitPrice = Number(product.price);
        const total = unitPrice * item.quantity;
        subtotal += total;

        product.stock -= item.quantity;

        orderItems.push({
          productId: product.id,
          productName: product.name,
          unitPrice,
          quantity: item.quantity,
          total,
        });

        await manager.getRepository(Product).save(product);
      }

      const deliveryFee = Number(process.env.DELIVERY_FEE ?? 8.9);
      const order = manager.getRepository(Order).create({
        customerId: input.customerId,
        deliveryAddress: input.deliveryAddress,
        neighborhood: input.neighborhood ?? null,
        city: input.city ?? null,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod: input.paymentMethod,
        notes: input.notes ?? null,
        status: OrderStatus.PENDING,
      });

      const saved = await manager.getRepository(Order).save(order);
      const rows = orderItems.map(item => manager.getRepository(OrderItem).create({
        ...item,
        orderId: saved.id,
      }));
      await manager.getRepository(OrderItem).save(rows);

      return this.findOne(saved.id);
    });
  }

  findMine(customerId: number) {
    return this.orders.find({
      where: { customerId },
      relations: { items: true },
      order: { createdAt: 'DESC' },
    });
  }

  findAll() {
    return this.orders.find({
      relations: { items: true },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: number, status: OrderStatus) {
    const order = await this.orders.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Pedido não encontrado.');
    order.status = status;
    return this.orders.save(order);
  }

  findOne(id: number) {
    return this.orders.findOne({
      where: { id },
      relations: { items: true },
    });
  }
}