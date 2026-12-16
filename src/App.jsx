import { useEffect, useState } from 'react';
import { apiRequest, getApiUrl, getToken, login, saveApiUrl, setToken } from './api';

export default function App() {
  const [serverUrl, setServerUrl] = useState(getApiUrl());
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [roomId, setRoomId] = useState('');
  const [startTime, setStartTime] = useState('2030-01-01T10:00');
  const [endTime, setEndTime] = useState('2030-01-01T12:00');

  const loadRooms = async () => {
    const list = await apiRequest('/rooms');
    setRooms(list);
  };

  const loadBookings = async () => {
    const list = await apiRequest('/bookings/my');
    setBookings(list);
  };

  useEffect(() => {
    if (getApiUrl()) {
      apiRequest('/rooms').then(setRooms).catch(() => {});
    }
  }, []);

  const handleConnect = async () => {
    try {
      const saved = saveApiUrl(serverUrl);
      setServerUrl(saved);
      await apiRequest('/health');
      await loadRooms();
      setMessage('Соединение установлено, адрес сохранён в localStorage');
    } catch (e) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  const handleRegister = async () => {
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setMessage('Пользователь зарегистрирован. Теперь войдите.');
    } catch (e) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  const handleLogin = async () => {
    try {
      await login(email, password);
      setLoggedIn(true);
      await loadBookings();
      setMessage('Вход выполнен');
    } catch (e) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  const handleLogout = () => {
    setToken('');
    setLoggedIn(false);
    setBookings([]);
    setMessage('Вы вышли из аккаунта');
  };

  const handleBook = async () => {
    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          room_id: Number(roomId),
          start_time: `${startTime}:00`,
          end_time: `${endTime}:00`,
        }),
      });
      await loadBookings();
      setMessage('Комната успешно забронирована');
    } catch (e) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' });
      await loadBookings();
      setMessage('Бронь отменена');
    } catch (e) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Бронирование репетиционных комнат</h1>

      <section style={{ marginBottom: '1.5rem' }}>
        <h3>1. Адрес сервера</h3>
        <input
          aria-label="Адрес сервера"
          value={serverUrl}
          onChange={(e) => setServerUrl(e.target.value)}
          placeholder="http://localhost:8000"
          style={{ width: 300, marginRight: 8 }}
        />
        <button onClick={handleConnect}>Сохранить и подключиться</button>
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h3>2. Авторизация</h3>
        <input
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email"
          style={{ marginRight: 8 }}
        />
        <input
          aria-label="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="пароль"
          style={{ marginRight: 8 }}
        />
        {!loggedIn ? (
          <>
            <button onClick={handleRegister} style={{ marginRight: 8 }}>Регистрация</button>
            <button onClick={handleLogin}>Войти</button>
          </>
        ) : (
          <button onClick={handleLogout}>Выйти</button>
        )}
      </section>

      <section style={{ marginBottom: '1.5rem' }}>
        <h3>3. Бронирование</h3>
        <select
          aria-label="Комната"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          style={{ marginRight: 8 }}
        >
          <option value="">-- выберите комнату --</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} (мест: {r.capacity})
            </option>
          ))}
        </select>
        <input
          aria-label="Начало"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          style={{ marginRight: 8 }}
        />
        <input
          aria-label="Конец"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          style={{ marginRight: 8 }}
        />
        <button onClick={handleBook} disabled={!roomId}>Забронировать</button>
      </section>

      {bookings.length > 0 && (
        <section style={{ marginBottom: '1.5rem' }}>
          <h3>Мои брони</h3>
          <ul>
            {bookings.map((b) => (
              <li key={b.id}>
                Комната #{b.room_id}: {b.start_time} — {b.end_time} ({b.status}){' '}
                {b.status === 'active' && (
                  <button onClick={() => handleCancel(b.id)}>Отменить</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {message && <p><strong>{message}</strong></p>}
    </div>
  );
}