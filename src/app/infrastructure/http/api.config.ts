import { InjectionToken } from '@angular/core';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ResponseKind = 'json' | 'text';

export interface BackendEndpoint {
  url: string;
  method: HttpMethod | null;
  responseKind?: ResponseKind | null;
}

export interface ApiConfig {
  baseUrl: string;
  login: BackendEndpoint;
  register: BackendEndpoint;
  clients: BackendEndpoint;
  clientDevices: BackendEndpoint;
  employees: BackendEndpoint;
  workOrders: BackendEndpoint;
  logout: BackendEndpoint;
  currentUser: BackendEndpoint;
}

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    baseUrl: 'http://localhost:8080',
    login: {
      url: '/auth/login',
      method: 'POST',
      responseKind: 'json',
    },
    register: {
      url: '/auth/register',
      method: 'POST',
      responseKind: 'json',
    },
    clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
    clientDevices: { url: '/dispositivo/misdispositivos', method: 'GET', responseKind: 'json' },
    employees: { url: '/empleado/listarempleados', method: 'GET', responseKind: 'json' },
    workOrders: { url: '/ordenTrabajo/listarordentrabajo', method: 'GET', responseKind: 'json' },
    logout: { url: '[LOGOUT_ENDPOINT]', method: null, responseKind: null },
    currentUser: { url: '/perfil/actual', method: 'GET', responseKind: 'json' },
  }),
});

export function endpointUrl(baseUrl: string, endpoint: BackendEndpoint): string {
  if (baseUrl.includes('[') || endpoint.url.includes('[') || !endpoint.url.trim()) {
    throw new Error('Configura la URL real del backend antes de realizar esta solicitud.');
  }
  if (!endpoint.method) {
    throw new Error('Configura el método HTTP real del endpoint antes de realizar esta solicitud.');
  }
  return `${baseUrl.replace(/\/$/, '')}/${endpoint.url.replace(/^\//, '')}`;
}

export function isEndpointConfigured(baseUrl: string, endpoint: BackendEndpoint): boolean {
  return (
    !baseUrl.includes('[') &&
    !endpoint.url.includes('[') &&
    !!endpoint.url.trim() &&
    !!endpoint.method
  );
}
