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
  changePassword: BackendEndpoint;
  updateProfile?: BackendEndpoint;
  clients: BackendEndpoint;
  clientById?: BackendEndpoint;
  createClient: BackendEndpoint;
  updateClient: BackendEndpoint;
  deleteClient: BackendEndpoint;
  registerClientDevice: BackendEndpoint;
  deleteClientDevice: BackendEndpoint;
  clientDevices: BackendEndpoint;
  clientNotifications?: BackendEndpoint;
  deleteNotification?: BackendEndpoint;
  employees: BackendEndpoint;
  employeeById?: BackendEndpoint;
  createEmployee: BackendEndpoint;
  updateEmployee: BackendEndpoint;
  deleteEmployee: BackendEndpoint;
  devices: BackendEndpoint;
  deviceById: BackendEndpoint;
  operationById?: BackendEndpoint;
  operations: BackendEndpoint;
  employeeOperations?: BackendEndpoint;
  updateOperation: BackendEndpoint;
  updateOperationState?: BackendEndpoint;
  registerOperation: BackendEndpoint;
  deleteOperationWorkOrders: BackendEndpoint;
  updateDevice: BackendEndpoint;
  workOrders: BackendEndpoint;
  employeeWorkOrders?: BackendEndpoint;
  workOrderById: BackendEndpoint;
  createWorkOrder: BackendEndpoint;
  updateWorkOrder: BackendEndpoint;
  updateWorkOrderState: BackendEndpoint;
  deleteWorkOrder: BackendEndpoint;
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
    changePassword: { url: '/auth/cambiarpassword', method: 'PUT', responseKind: 'text' },
    updateProfile: { url: '/perfil/actualizarperfil', method: 'PUT', responseKind: 'text' },
    clients: { url: '/cliente/listaclientes', method: 'GET', responseKind: 'json' },
    clientById: { url: '/cliente/vercliente/{id}', method: 'GET', responseKind: 'json' },
    createClient: { url: '/cliente/registrarcliente', method: 'POST', responseKind: 'json' },
    updateClient: { url: '/cliente/actualizarcliente/{id}', method: 'PUT', responseKind: 'json' },
    deleteClient: { url: '/cliente/eliminarcliente/{id}', method: 'DELETE', responseKind: 'text' },
    registerClientDevice: {
      url: '/cliente/registrardispositivo/{idCliente}/dispositivo',
      method: 'POST',
      responseKind: 'json',
    },
    deleteClientDevice: {
      url: '/cliente/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}',
      method: 'DELETE',
      responseKind: 'text',
    },
    clientDevices: { url: '/dispositivo/misdispositivos', method: 'GET', responseKind: 'json' },
    clientNotifications: {
      url: '/notificacion/listarmisnotificaciones',
      method: 'GET',
      responseKind: 'json',
    },
    deleteNotification: {
      url: '/notificacion/eliminarNotificacion/{idNotificacion}',
      method: 'DELETE',
      responseKind: 'text',
    },
    employees: { url: '/empleado/listarempleados', method: 'GET', responseKind: 'json' },
    employeeById: { url: '/empleado/verempleado/{id}', method: 'GET', responseKind: 'json' },
    createEmployee: { url: '/empleado/registarempleado', method: 'POST', responseKind: 'json' },
    updateEmployee: {
      url: '/empleado/actualizarempleado/{id}',
      method: 'PUT',
      responseKind: 'json',
    },
    deleteEmployee: {
      url: '/empleado/eliminarempleado/{id}',
      method: 'DELETE',
      responseKind: 'text',
    },
    devices: { url: '/dispositivo/listardispositivos', method: 'GET', responseKind: 'json' },
    deviceById: { url: '/dispositivo/verdispositivo/{id}', method: 'GET', responseKind: 'json' },
    operations: { url: '/operacion/listaroperaciones', method: 'GET', responseKind: 'json' },
    employeeOperations: { url: '/operacion/mis-operaciones', method: 'GET', responseKind: 'json' },
    operationById: { url: '/operacion/veroperacion/{id}', method: 'GET', responseKind: 'json' },
    updateOperation: {
      url: '/operacion/actualizaroperacion/{id}',
      method: 'PUT',
      responseKind: 'text',
    },
    updateOperationState: {
      url: '/operacion/{id}/estado',
      method: 'PATCH',
      responseKind: 'text',
    },
    registerOperation: {
      url: '/ordenTrabajo/registraroperacion/{idOrdenTrabajo}/operacion',
      method: 'POST',
      responseKind: 'text',
    },
    deleteOperationWorkOrders: {
      url: '/ordenTrabajo/{idOrdenTrabajo}/operacion/{idOperacion}',
      method: 'DELETE',
      responseKind: 'text',
    },
    updateDevice: {
      url: '/dispositivo/actualizardispositivo/{id}',
      method: 'PUT',
      responseKind: 'text',
    },
    workOrders: { url: '/ordenTrabajo/listarordentrabajo', method: 'GET', responseKind: 'json' },
    employeeWorkOrders: {
      url: '/ordenTrabajo/mis-ordenestrabajo',
      method: 'GET',
      responseKind: 'json',
    },
    workOrderById: {
      url: '/ordenTrabajo/verordentrabajo/{id}',
      method: 'GET',
      responseKind: 'json',
    },
    createWorkOrder: {
      url: '/ordenTrabajo/crearordentrabajo',
      method: 'POST',
      responseKind: 'json',
    },
    updateWorkOrder: {
      url: '/ordenTrabajo/actualizarorden/{id}',
      method: 'PUT',
      responseKind: 'json',
    },
    updateWorkOrderState: {
      url: '/ordenTrabajo/{id}/estado',
      method: 'PATCH',
      responseKind: 'text',
    },
    deleteWorkOrder: {
      url: '/ordenTrabajo/eliminarorden/{id}',
      method: 'DELETE',
      responseKind: 'text',
    },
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
    throw new Error(
      'La URL base del backend debe usar HTTP(S) y no incluir credenciales ni query.',
    );
  }

  const basePath = base.pathname.replace(/\/+$/, '');
  const resolved = new URL(endpointPath.replace(/^\/+/, ''), `${base.origin}${basePath}/`);
  const staysWithinBase =
    !basePath || resolved.pathname === basePath || resolved.pathname.startsWith(`${basePath}/`);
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
