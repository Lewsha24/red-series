#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6964e04354af534e5caefb2bae8f574c26be5e203c179d126a5102f9525a90b3/contract';
import startContract from '../../snapshots/6964e04354af534e5caefb2bae8f574c26be5e203c179d126a5102f9525a90b3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d98e07b8bb77cad9a4301574f2a0521b3fda574e24d9ff93a1258690347fb705/contract';
import endContract from '../../snapshots/d98e07b8bb77cad9a4301574f2a0521b3fda574e24d9ff93a1258690347fb705/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Episode',
        column: 'episode_number',
        type: 'int4',
        temporaryDefault: sql`0`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Episode',
        column: 'season_number',
        type: 'int4',
        temporaryDefault: sql`0`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'genres',
        column: 'name',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
