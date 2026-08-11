import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../common/entities/tenant-base.entity';

@Entity('products')
export class Product extends TenantBaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ unique: true })
  barcode: string;

  @Column({ nullable: true })
  sku: string;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  costPrice: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  salePrice: number;

  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  promotionalPrice: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  margin: number;

  @Column('int', { default: 0 })
  stock: number;

  @Column('int', { default: 0 })
  stockMinimum: number;

  @Column({ nullable: true })
  expiryDate: string;

  @Column({ nullable: true })
  location: string;
}
