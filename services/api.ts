import axios from 'axios';
import { EventsDto, MerchandiseDto, TrackDto } from '../types';

// Read from env or default to Render URL provided
const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'https://music-0o1i.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const isFormData = (value: unknown): value is FormData => {
  return typeof FormData !== 'undefined' && value instanceof FormData;
};

// Interceptor to inject the Auth0 Token if available
export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// --- Service Methods ---

export const EventService = {
  getAll: async (): Promise<EventsDto[]> => {
    const response = await api.get<EventsDto[]>('/events/getAll');
    return response.data;
  },
  create: async (data: Partial<EventsDto> | FormData) => {
    if (isFormData(data)) {
      return api.post('/events/create', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.post('/events/create', data);
  },
  update: async (id: number, data: Partial<EventsDto> | FormData) => {
    if (isFormData(data)) {
      return api.patch(`/events/update/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.patch(`/events/update/${id}`, data);
  },
  delete: async (id: number) => {
    return api.delete(`/events/delete/${id}`);
  }
};

export const MerchandiseService = {
  getAll: async (): Promise<MerchandiseDto[]> => {
    const response = await api.get<MerchandiseDto[]>('/merchandise/getAll');
    return response.data;
  },
  // Note: Endpoint is /merchandise/upload based on SecurityConfig
  create: async (data: Partial<MerchandiseDto> | FormData) => {
    if (isFormData(data)) {
      return api.post('/merchandise/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.post('/merchandise/upload', data);
  },
  update: async (id: number, data: Partial<MerchandiseDto> | FormData) => {
    if (isFormData(data)) {
      return api.patch(`/merchandise/update/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.patch(`/merchandise/update/${id}`, data);
  },
  delete: async (id: number) => {
    return api.delete(`/merchandise/delete/${id}`);
  }
};

export const TrackService = {
  getAll: async (): Promise<TrackDto[]> => {
    const response = await api.get<TrackDto[]>('/track/getAll');
    return response.data;
  },
  // Note: Endpoint is /track/upload based on SecurityConfig
  create: async (data: Partial<TrackDto> | FormData) => {
    // Track endpoints in this backend commonly bind via @RequestParam / @ModelAttribute.
    // Sending JSON can result in null fields being persisted, so prefer FormData.
    if (!isFormData(data)) {
      const fd = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        fd.append(key, String(value));
      });
      return api.post('/track/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.post('/track/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  update: async (id: number, data: Partial<TrackDto> | FormData) => {
    // Same rationale as create(): prefer FormData to satisfy Spring parameter binding.
    if (!isFormData(data)) {
      const fd = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        fd.append(key, String(value));
      });
      return api.patch(`/track/update/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.patch(`/track/update/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  delete: async (id: number) => {
    return api.delete(`/track/delete/${id}`);
  }
};

export const UploadService = {
  uploadImage: async (file: File): Promise<string> => {
    const uploadUrl =
      (import.meta as any).env?.VITE_MEDIA_UPLOAD_URL || (import.meta as any).env?.VITE_MEDIA_UPLOAD_PATH;

    if (!uploadUrl) {
      throw new Error('Upload endpoint not configured. Set VITE_MEDIA_UPLOAD_PATH (relative) or VITE_MEDIA_UPLOAD_URL (absolute).');
    }

    const formData = new FormData();
    // Common backend field name
    formData.append('file', file);

    const client = typeof uploadUrl === 'string' && uploadUrl.startsWith('http') ? axios : api;
    const headers: Record<string, string> = { 'Content-Type': 'multipart/form-data' };
    // If using the raw axios client for absolute URL, reuse any auth header we already have configured.
    const authHeader = (api.defaults.headers.common as any)?.Authorization;
    if (client === axios && authHeader) headers['Authorization'] = String(authHeader);

    const response = await client.post(uploadUrl, formData, { headers });

    const data = response.data;
    const url =
      data?.url ||
      data?.imageUrl ||
      data?.secure_url ||
      data?.result?.url ||
      data?.result?.variants?.[0];

    if (!url || typeof url !== 'string') {
      throw new Error('Upload succeeded but no URL was returned by the server.');
    }

    return url;
  },
};

export default api;