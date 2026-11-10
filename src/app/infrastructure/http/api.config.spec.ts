import { describe, expect, it } from 'vitest';
import { BackendEndpoint, configuredEndpoint } from './api.config';

describe('configuredEndpoint', () => {
  it('joins a relative endpoint to the base URL while preserving its path', () => {
    const endpoint: BackendEndpoint = { url: '/auth/login', method: 'POST' };

    expect(configuredEndpoint(' https://api.example.test/v1/ ', endpoint)).toEqual({
      url: 'https://api.example.test/v1/auth/login',
      method: 'POST',
    });
  });

  it('preserves endpoint query parameters', () => {
    const endpoint: BackendEndpoint = { url: '/users?active=true', method: 'GET' };

    expect(configuredEndpoint('https://api.example.test/api', endpoint).url).toBe(
      'https://api.example.test/api/users?active=true',
    );
  });

  it.each([
    ['', { url: '/login', method: 'POST' }],
    ['[API_BASE_URL]', { url: '/login', method: 'POST' }],
    ['https://api.example.test', { url: '[LOGIN_ENDPOINT]', method: 'POST' }],
    ['not-a-url', { url: '/login', method: 'POST' }],
    ['ftp://api.example.test', { url: '/login', method: 'POST' }],
    ['https://api.example.test', { url: 'https://other.example.test/login', method: 'POST' }],
    ['https://api.example.test', { url: '/../login', method: 'POST' }],
    ['https://api.example.test', { url: '/login', method: null }],
  ] as const)('rejects invalid API configuration', (baseUrl, endpoint) => {
    expect(() => configuredEndpoint(baseUrl, endpoint)).toThrow();
  });
});
