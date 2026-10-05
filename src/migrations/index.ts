import * as migration_20261005_001434 from './20261005_001434';
import * as migration_20261005_014221 from './20261005_014221';
import * as migration_20261005_081500 from './20261005_081500';

export const migrations = [
  {
    up: migration_20261005_001434.up,
    down: migration_20261005_001434.down,
    name: '20261005_001434',
  },
  {
    up: migration_20261005_014221.up,
    down: migration_20261005_014221.down,
    name: '20261005_014221',
  },
  {
    up: migration_20261005_081500.up,
    down: migration_20261005_081500.down,
    name: '20261005_081500',
  },
];
