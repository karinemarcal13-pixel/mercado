import { Entity, Column } from 'typeorm';
import { TenantBaseEntity } from '../common/entities/tenant-base.entity';

@Entity('users')
export class User extends TenantBaseEntity {
  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  name: string;

  @Column('simple-array')
  roles: string[];
}
