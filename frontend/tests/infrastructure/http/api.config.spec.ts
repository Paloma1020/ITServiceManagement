import { describe, expect, it } from 'vitest';
import { BackendEndpoint, endpointUrl } from '../../../src/app/infrastructure/http/api.config';

const getEndpoint = (url: string): BackendEndpoint => ({ url, method: 'GET' });

describe('endpointUrl', () => {
  it('joins relative paths to the API base path and preserves query parameters', () => {
    expect(endpointUrl('https://api.example.test/v1/', getEndpoint('/clientes?page=2'))).toBe(
      'https://api.example.test/v1/clientes?page=2',
    );
  });

  it.each(['../escape', '%2e%2e/escape', '//other.example/resource'])(
    'rejects routes outside the configured API prefix: %s',
    (path) => {
      expect(() => endpointUrl('https://api.example.test/v1', getEndpoint(path))).toThrow();
    },
  );

  it('rejects absolute endpoint URLs', () => {
    expect(() =>
      endpointUrl(
        'https://api.example.test/v1',
        getEndpoint('https://other.example/resource'),
      ),
    ).toThrow('ruta relativa');
  });

  it('rejects non-HTTP base URLs', () => {
    expect(() => endpointUrl('ftp://api.example.test/v1', getEndpoint('clientes'))).toThrow(
      'HTTP(S)',
    );
  });

  it('rejects endpoints which have not been configured', () => {
    expect(() =>
      endpointUrl('https://[API_HOST]', getEndpoint('[CLIENTS_ENDPOINT]')),
    ).toThrow('URL real');
  });
});
