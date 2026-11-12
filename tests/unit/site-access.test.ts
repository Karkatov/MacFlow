import { describe, expect, it } from 'vitest';
import {
  decodeBasicAuthorization,
  getSiteAccessConfig,
  isBasicAuthAuthorized,
  isSiteAccessEnabled,
  timingSafeEqual,
  type SiteAccessConfig,
} from '@/lib/site-access';

function basic(credentials: string): string {
  return `Basic ${Buffer.from(credentials, 'utf8').toString('base64')}`;
}

function config(overrides: Partial<SiteAccessConfig> = {}): SiteAccessConfig {
  return {
    enabled: true,
    username: 'tester',
    password: 'correct horse battery staple',
    misconfigured: false,
    ...overrides,
  };
}

describe('site access mode', () => {
  it('включается и выключается явным значением', () => {
    expect(isSiteAccessEnabled('true')).toBe(true);
    expect(isSiteAccessEnabled('TRUE')).toBe(true);
    expect(isSiteAccessEnabled('false')).toBe(false);
    expect(isSiteAccessEnabled('FALSE')).toBe(false);
  });

  it('по умолчанию выключен, без неявных значений', () => {
    expect(isSiteAccessEnabled(undefined)).toBe(false);
    expect(isSiteAccessEnabled('')).toBe(false);
    expect(isSiteAccessEnabled('yes')).toBe(false);
  });

  it('считает конфигурацию неполной без логина или пароля', () => {
    expect(
      getSiteAccessConfig({
        SITE_ACCESS_ENABLED: 'true',
      } as unknown as NodeJS.ProcessEnv).misconfigured,
    ).toBe(true);

    expect(
      getSiteAccessConfig({
        SITE_ACCESS_ENABLED: 'true',
        SITE_ACCESS_USERNAME: 'tester',
        SITE_ACCESS_PASSWORD: 'secret',
      } as unknown as NodeJS.ProcessEnv).misconfigured,
    ).toBe(false);
  });

  it('не требует данных при выключенной защите', () => {
    expect(
      getSiteAccessConfig({
        SITE_ACCESS_ENABLED: 'false',
      } as unknown as NodeJS.ProcessEnv).misconfigured,
    ).toBe(false);
  });
});

describe('Basic Auth', () => {
  it('разбирает корректный заголовок', () => {
    expect(decodeBasicAuthorization(basic('tester:secret'))).toEqual({
      username: 'tester',
      password: 'secret',
    });
  });

  it('поддерживает UTF-8 и двоеточия в пароле', () => {
    expect(decodeBasicAuthorization(basic('тестер:пароль:ещё'))).toEqual({
      username: 'тестер',
      password: 'пароль:ещё',
    });
  });

  it('отклоняет некорректные заголовки', () => {
    expect(decodeBasicAuthorization(null)).toBeNull();
    expect(decodeBasicAuthorization('Bearer token')).toBeNull();
    expect(decodeBasicAuthorization('Basic')).toBeNull();
    expect(decodeBasicAuthorization('Basic not-base64!')).toBeNull();
    expect(decodeBasicAuthorization(basic('no-colon'))).toBeNull();
  });

  it('сравнивает строки без раннего выхода', () => {
    expect(timingSafeEqual('same', 'same')).toBe(true);
    expect(timingSafeEqual('same', 'diff')).toBe(false);
    expect(timingSafeEqual('short', 'longer')).toBe(false);
    expect(timingSafeEqual('', '')).toBe(true);
  });

  it('пропускает только верные учётные данные', () => {
    expect(isBasicAuthAuthorized(basic('tester:correct horse battery staple'), config())).toBe(
      true,
    );
    expect(isBasicAuthAuthorized(basic('tester:wrong'), config())).toBe(false);
    expect(isBasicAuthAuthorized(basic('other:correct horse battery staple'), config())).toBe(
      false,
    );
    expect(isBasicAuthAuthorized(null, config())).toBe(false);
  });

  it('не пропускает при выключенной или неполной конфигурации', () => {
    const header = basic('tester:correct horse battery staple');

    expect(isBasicAuthAuthorized(header, config({ enabled: false }))).toBe(false);
    expect(isBasicAuthAuthorized(header, config({ misconfigured: true }))).toBe(false);
  });
});
