import axios from 'axios';
import { Template } from '../types/template';

const getApiUrls = () => {
  const urls: string[] = [];
  if (typeof window !== 'undefined' && window.location.hostname) {
    urls.push(`http://${window.location.hostname}:8000/api/v1/templates`);
  }
  urls.push('http://localhost:8000/api/v1/templates');
  urls.push('/api/v1/templates');
  return urls;
};

async function fetchWithFallback<T>(requestFn: (baseUrl: string) => Promise<T>): Promise<T> {
  const urls = getApiUrls();
  let lastErr: any = null;
  for (const url of urls) {
    try {
      return await requestFn(url);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

export const api = {
  getTemplates: async (category?: string, search?: string): Promise<Template[]> => {
    return fetchWithFallback((baseUrl) =>
      axios.get(baseUrl, { params: { category, search } }).then((r) => r.data)
    );
  },
  getTemplate: async (id: string): Promise<Template> => {
    return fetchWithFallback((baseUrl) =>
      axios.get(`${baseUrl}/${id}`).then((r) => r.data)
    );
  },
  createTemplate: async (data: Partial<Template>): Promise<Template> => {
    return fetchWithFallback((baseUrl) =>
      axios.post(baseUrl, data).then((r) => r.data)
    );
  },
  updateTemplate: async (id: string, data: Partial<Template>): Promise<Template> => {
    return fetchWithFallback((baseUrl) =>
      axios.put(`${baseUrl}/${id}`, data).then((r) => r.data)
    );
  },
  deleteTemplate: async (id: string): Promise<void> => {
    return fetchWithFallback((baseUrl) =>
      axios.delete(`${baseUrl}/${id}`).then((r) => r.data)
    );
  },
  testPrompt: async (id: string, variables_input: Record<string, string>): Promise<{ generated_text: string }> => {
    return fetchWithFallback((baseUrl) =>
      axios.post(`${baseUrl}/${id}/test-prompt`, { variables_input }).then((r) => r.data)
    );
  }
};
