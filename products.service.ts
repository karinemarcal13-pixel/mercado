import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private readonly productRepository: Repository<Product>) {}

  async create(payload: Partial<Product>): Promise<Product> {
    const entity = this.productRepository.create(payload);
    return this.productRepository.save(entity);
  }

  async listByTenant(tenantId: string): Promise<Product[]> {
    return this.productRepository.find({ where: { tenantId } });
  }

  async findByBarcode(tenantId: string, barcode: string): Promise<Product | null> {
    return this.productRepository.findOne({ where: { tenantId, barcode } });
  }
}
