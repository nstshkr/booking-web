import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { apiRequest, getApiUrl, saveApiUrl } from './api';

describe('localStorage и API', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('сохраняет адрес сервера без лишних слэшей', () => {
    saveApiUrl('http://localhost:8000///');
    expect(getApiUrl()).toBe('http://localhost:8000');
  });

  it('возвращает пустую строку, если адрес не задан', () => {
    expect(getApiUrl()).toBe('');
  });

  it('apiRequest выдаёт ошибку без адреса сервера', async () => {
    await expect(apiRequest('/health')).rejects.toThrow('Сначала укажите адрес сервера');
  });

  it('apiRequest добавляет заголовок Authorization', async () => {
    saveApiUrl('http://localhost:8000');
    localStorage.setItem('booking_token', 'test-token');
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    const res = await apiRequest('/health');
    expect(res).toEqual({ status: 'ok' });
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/health',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      }),
    );
  });
});

describe('Компонент App', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
  });

  it('сохраняет введённый адрес сервера в localStorage', async () => {
    render(<App />);
    const input = screen.getByLabelText('Адрес сервера');
    fireEvent.change(input, { target: { value: 'http://localhost:8000/' } });
    fireEvent.click(screen.getByText('Сохранить и подключиться'));

    expect(localStorage.getItem('booking_api_url')).toBe('http://localhost:8000');
  });
});