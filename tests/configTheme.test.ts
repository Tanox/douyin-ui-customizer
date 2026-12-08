// tests/configTheme.test.ts v2.3.0
// 校验旧版 darkMode 与 theme 的迁移归一化，避免面板出现两个互相矛盾的深色开关。

import { clonePlain, migrateConfig } from '../src/configCore';
import { DEFAULT_CONFIG, type Config } from '../src/configDefaults';

function legacyConfig(theme: Config['theme'], darkMode: boolean): Config {
  const config = clonePlain(DEFAULT_CONFIG);
  config.version = '2.2.0';
  config.theme = theme;
  config.darkMode = darkMode;
  return config;
}

describe('配置主题迁移', () => {
  test('旧版 darkMode=true 会迁移为深色主题', () => {
    const migrated = migrateConfig(legacyConfig('light', true));
    expect(migrated.theme).toBe('dark');
    expect(migrated.darkMode).toBe(true);
  });

  test('theme=dark 会补齐 darkMode', () => {
    const migrated = migrateConfig(legacyConfig('dark', false));
    expect(migrated.theme).toBe('dark');
    expect(migrated.darkMode).toBe(true);
  });

  test('浅色配置保持浅色', () => {
    const migrated = migrateConfig(legacyConfig('light', false));
    expect(migrated.theme).toBe('light');
    expect(migrated.darkMode).toBe(false);
  });
});
