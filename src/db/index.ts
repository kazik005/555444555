const API_BASE = '/api';

const fetchApi = async (path: string, options?: RequestInit) => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API Request failed');
  }
  return response.json();
};

export const dbAdapter = {
  categories: {
    list: (params?: any) => fetchApi('/categories'),
    get: (id: number) => fetchApi(`/categories/${id}`),
    create: (data: any) => fetchApi('/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/categories/${id}`, { method: 'DELETE' }),
  },
  articles: {
    list: (params?: any) => fetchApi('/articles'),
    get: (id: number) => fetchApi(`/articles/${id}`),
    create: (data: any) => fetchApi('/articles', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/articles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/articles/${id}`, { method: 'DELETE' }),
  },
  news: {
    list: (params?: any) => {
      const searchParams = new URLSearchParams();
      if (params?.category_id) searchParams.append('category_id', params.category_id);
      const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
      return fetchApi(`/news${query}`);
    },
    get: (id: number) => fetchApi(`/news/${id}`),
    create: (data: any) => fetchApi('/news', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/news/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/news/${id}`, { method: 'DELETE' }),
  },
  offers: {
    list: (params?: any) => fetchApi('/offers'),
    get: (id: number) => fetchApi(`/offers/${id}`),
    create: (data: any) => fetchApi('/offers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/offers/${id}`, { method: 'DELETE' }),
  },
  affiliates: {
    list: (params?: any) => fetchApi('/affiliates'),
    get: (id: number) => fetchApi(`/affiliates/${id}`),
    create: (data: any) => fetchApi('/affiliates', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/affiliates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/affiliates/${id}`, { method: 'DELETE' }),
  },
  rates: {
    list: (params?: any) => fetchApi('/rates'),
    update: (id: number, data: any) => fetchApi(`/rates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/rates/${id}`, { method: 'DELETE' }),
  },
  promoCodes: {
    list: (params?: any) => fetchApi('/promo-codes'),
    create: (data: any) => fetchApi('/promo-codes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/promo-codes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/promo-codes/${id}`, { method: 'DELETE' }),
  },
  forumTopics: {
    list: (params?: any) => fetchApi('/forum-topics'),
    create: (data: any) => fetchApi('/forum-topics', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => fetchApi(`/forum-topics/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/forum-topics/${id}`, { method: 'DELETE' }),
  },
  externalNews: {
    list: (type: 'finance' | 'crypto') => fetchApi(`/news-parse/news/external?type=${type}`),
    sync: (type: 'finance' | 'crypto') => fetchApi(`/news-parse/sync`, { method: 'POST', body: JSON.stringify({ type }) }),
  }
};
