import { createClient } from '@blinkdotnew/sdk';

// Используем значения по умолчанию, если переменные окружения не заданы
const projectId = (import.meta as any).env.VITE_BLINK_PROJECT_ID || 'metod-finance-hub-vb5rh5y0';
const publishableKey = (import.meta as any).env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_YBYvM7bNi_9CJELLDOGcFHXWK5HIAvm_';

export const blink = createClient({
  projectId,
  publishableKey,
  auth: { 
    mode: 'headless',
    roles: {
      admin: { permissions: ['*'] },
      user: { permissions: ['forum.post'] }
    }
  }
});

// Helper for easier database access through dbAdapter
export const db = (blink as any).db;
