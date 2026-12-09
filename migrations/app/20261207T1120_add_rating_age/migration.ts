#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/051d378fdec4bed4a7fed0db18aee65449d49454c010bb46e00e30b92c89514f/contract';
import startContract from '../../snapshots/051d378fdec4bed4a7fed0db18aee65449d49454c010bb46e00e30b92c89514f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/6964e04354af534e5caefb2bae8f574c26be5e203c179d126a5102f9525a90b3/contract';
import endContract from '../../snapshots/6964e04354af534e5caefb2bae8f574c26be5e203c179d126a5102f9525a90b3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'series',
        column: col('rating_age', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
