import { Entity, Column } from 'typeorm';
import { TenantBaseEntity } from '../common/entities/tenant-base.entity';

@Entity('tenants')
export class Tenant extends TenantBaseEntity {
  @Column({ unique: true })
  code: string;

  @Column()
  companyName: string;

  @Column()
  cnpj: string;

  @Column()
  plan: string;

  @Column({ default: true })
  active: boolean;

  @Column({ nullable: true })
  email: string;
}
