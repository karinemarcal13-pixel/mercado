import { Injectable } from '@nestjs/common';

@Injectable()
export class PdvService {
  createSale(payload: any) {
    return {
      status: 'offline-pending',
      message: 'Venda armazenada localmente para sincronização posterior.',
      sale: payload,
    };
  }

  syncSale(payload: any) {
    return {
      status: 'synced',
      sale: payload,
    };
  }
}
