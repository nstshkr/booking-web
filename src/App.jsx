import { useEffect, useState } from 'react';
import { apiRequest, getApiUrl, getToken, login, saveApiUrl, setToken } from './api';

export default function App() {
  const [serverUrl, setServerUrl] = useState(getApiUrl());
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [roomId, setRoomId] = useState('');
  const [startTime, setStartTime] = useState('2030-01-01T10:00');
  const [endTime, setEndTime] = useState('2030-01-01T12:00');

  const notify = (text, error = false) => {
    setMessage(text);
    setIsError(error);
  };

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
      notify('Соединение установлено, адрес сохранён в localStorage');
    } catch (e) {
      notify(`Ошибка: ${e.message}`, true);
    }
  };

  const handleRegister = async () => {
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      notify('Пользователь зарегистрирован. Теперь войдите.');
    } catch (e) {
      notify(`Ошибка: ${e.message}`, true);
    }
  };

  const handleLogin = async () => {
    try {
      await login(email, password);
      setLoggedIn(true);
      await loadBookings();
      notify('Вход выполнен');
    } catch (e) {
      notify(`Ошибка: ${e.message}`, true);
    }
  };

  const handleLogout = () => {
    setToken('');
    setLoggedIn(false);
    setBookings([]);
    notify('Вы вышли из аккаунта');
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
      notify('Комната успешно забронирована');
    } catch (e) {
      notify(`Ошибка: ${e.message}`, true);
    }
  };

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' });
      await loadBookings();
      notify('Бронь отменена');
    } catch (e) {
      notify(`Ошибка: ${e.message}`, true);
    }
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Бронирование репетиционных комнат</h1>
        <p>Подключение к FastAPI-серверу и управление бронями</p>
      </header>

      <section className="card">
        <h3 className="card-title">1. Адрес сервера</h3>
        <div className="row">
          <input
            className="grow"
            aria-label="Адрес сервера"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="http://localhost:8000"
          />
          <button className="btn-primary" onClick={handleConnect}>
            Сохранить и подключиться
          </button>
        </div>
      </section>

      <section className="card">
        <h3 className="card-title">2. Авторизация</h3>
        <div className="row">
          <input
            className="grow"
            aria-label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
          />
          <input
            className="grow"
            aria-label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
          />
          {!loggedIn ? (
            <>
              <button className="btn-secondary" onClick={handleRegister}>
                Регистрация
              </button>
              <button className="btn-primary" onClick={handleLogin}>
                Войти
              </button>
            </>
          ) : (
            <button className="btn-secondary" onClick={handleLogout}>
              Выйти
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <h3 className="card-title">3. Бронирование</h3>
        <div className="row">
          <select
            className="grow"
            aria-label="Комната"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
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
          />
          <input
            aria-label="Конец"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
          <button className="btn-primary" onClick={handleBook} disabled={!roomId}>
            Забронировать
          </button>
        </div>

        {message && <div className={`alert ${isError ? 'error' : ''}`}>{message}</div>}
      </section>

      {bookings.length > 0 && (
        <section className="card">
          <h3 className="card-title">Мои брони</h3>
          <ul className="booking-list">
            {bookings.map((b) => (
              <li key={b.id} className="booking-item">
                <span>
                  <strong>Комната #{b.room_id}</strong> — {b.start_time} — {b.end_time}{' '}
                  <span className={`badge ${b.status === 'active' ? 'active' : 'cancelled'}`}>
                    {b.status === 'active' ? 'активна' : 'отменена'}
                  </span>
                </span>
                {b.status === 'active' && (
                  <button className="btn-danger" onClick={() => handleCancel(b.id)}>
                    Отменить
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}