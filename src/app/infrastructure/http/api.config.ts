import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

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
    baseUrl: environment.apiBaseUrl,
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
  const endpointPath = endpoint.url.trim();
  if (baseUrl.includes('[') || endpointPath.includes('[') || !endpointPath) {
    throw new Error('Configura la URL real del backend antes de realizar esta solicitud.');
  }
  if (!endpoint.method) {
    throw new Error('Configura el método HTTP real del endpoint antes de realizar esta solicitud.');
  }
  if (/^[a-z][a-z\d+.-]*:/i.test(endpointPath) || endpointPath.startsWith('//')) {
    throw new Error('Configura la ruta del endpoint como una ruta relativa al API base.');
  }

  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    throw new Error('Configura una URL base HTTP(S) válida para el backend.');
  }
  if (
    (base.protocol !== 'http:' && base.protocol !== 'https:') ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error('La URL base del backend debe usar HTTP(S) y no incluir credenciales ni query.');
  }

  const basePath = base.pathname.replace(/\/+$/, '');
  const resolved = new URL(
    endpointPath.replace(/^\/+/, ''),
    `${base.origin}${basePath}/`,
  );
  const staysWithinBase =
    !basePath ||
    resolved.pathname === basePath ||
    resolved.pathname.startsWith(`${basePath}/`);
  if (resolved.origin !== base.origin || !staysWithinBase || resolved.hash) {
    throw new Error('La ruta del endpoint no puede escapar del prefijo de la API.');
  }

  return resolved.toString();
}

export function isEndpointConfigured(baseUrl: string, endpoint: BackendEndpoint): boolean {
  return (
    !baseUrl.includes('[') &&
    !endpoint.url.includes('[') &&
    !!endpoint.url.trim() &&
    !!endpoint.method
  );
}
