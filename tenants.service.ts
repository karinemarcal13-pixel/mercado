import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './tenant.entity';

@Injectable()
export class TenantsService {
  constructor(@InjectRepository(Tenant) private readonly tenantRepository: Repository<Tenant>) {}

  async create(data: Partial<Tenant>): Promise<Tenant> {
    const entity = this.tenantRepository.create(data);
    return this.tenantRepository.save(entity);
  }

  async findById(id: string): Promise<Tenant> {
    return this.tenantRepository.findOne({ where: { id } });
  }

  async list(): Promise<Tenant[]> {
    return this.tenantRepository.find();
  }
}
