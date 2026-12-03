import { describe, expect, it } from 'vitest';
import { compareSemver, pickAssetForPlatform, type ReleaseAsset } from '../updater';

describe('App Updater Service', () => {
  it('compares SemVer versions accurately', () => {
    expect(compareSemver('1.4.0', '1.3.0')).toBeGreaterThan(0);
    expect(compareSemver('v2.0.0', '1.9.9')).toBeGreaterThan(0);
    expect(compareSemver('v1.4.0', '1.4.0')).toBe(0);
    expect(compareSemver('1.3.9', '1.4.0')).toBeLessThan(0);
  });

  it('picks the correct release binary for each platform', () => {
    const assets: ReleaseAsset[] = [
      { name: 'Lich-Viet-NTQTECH-1.4.0.apk', browser_download_url: 'https://example.com/app.apk', size: 10 },
      { name: 'Lich Viet 1.4.0.exe', browser_download_url: 'https://example.com/portable.exe', size: 20 },
      { name: 'Lich Viet Setup 1.4.0.exe', browser_download_url: 'https://example.com/setup.exe', size: 30 },
      { name: 'Lich Viet-1.4.0.dmg', browser_download_url: 'https://example.com/app.dmg', size: 40 },
    ];

    expect(pickAssetForPlatform(assets, 'windows')?.name).toBe('Lich Viet Setup 1.4.0.exe');
    expect(pickAssetForPlatform(assets, 'android')?.name).toBe('Lich-Viet-NTQTECH-1.4.0.apk');
    expect(pickAssetForPlatform(assets, 'macos')?.name).toBe('Lich Viet-1.4.0.dmg');
    expect(pickAssetForPlatform(assets, 'web')).toBeNull();
  });
});
