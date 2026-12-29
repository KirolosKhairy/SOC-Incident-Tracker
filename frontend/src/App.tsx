import { useCallback, useEffect, useMemo, useState } from 'react';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';
import type { CreateIncidentInput, Incident, Severity } from './types/incident';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
const API_URL = API_BASE_URL ? API_BASE_URL + '/items' : '/api/items';
const API_LABEL = API_BASE_URL ? '/items' : '/api/items';

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Не удалось выполнить запрос. Проверьте соединение с сервером.';
}

function apiErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string') return message;
  }
  return 'Ошибка сервера (HTTP ' + status + '). Попробуйте ещё раз.';
}

function App() {
  const [items, setItems] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');

  const loadItems = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Сервер вернул HTTP ' + response.status + '.');
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error('Сервер вернул некорректный список.');
      setItems(data as Incident[]);
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const handleCreate = async (input: CreateIncidentInput): Promise<boolean> => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(apiErrorMessage(payload, response.status));

      const created = payload as Incident;
      setItems((current) => [
        created,
        ...current.filter((item) => item.id !== created.id),
      ]);
      return true;
    } catch (error) {
      setSubmitError(errorMessage(error));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('ru');
    return items.filter((item) => {
      const matchesText =
        query.length === 0 ||
        item.title.toLocaleLowerCase('ru').includes(query) ||
        item.description.toLocaleLowerCase('ru').includes(query);
      const matchesSeverity =
        severityFilter === 'all' || item.severity === severityFilter;
      return matchesText && matchesSeverity;
    });
  }, [items, search, severityFilter]);

  const highCount = items.filter((item) => item.severity === 'high').length;
  const mediumCount = items.filter((item) => item.severity === 'medium').length;
  const lowCount = items.filter((item) => item.severity === 'low').length;
  const hasFilters = search.trim().length > 0 || severityFilter !== 'all';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="SOC Tracker — главная">
          <span className="brand-mark">S</span>
          <span className="brand-copy">
            <strong>SOC TRACKER</strong>
            <small>INCIDENT MANAGEMENT</small>
          </span>
        </a>

        <div className="sidebar-section-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="sidebar-nav" aria-label="Основная навигация">
          <a className="nav-link nav-link-active" href="#incident-list">
            <span className="nav-icon" aria-hidden="true">▤</span>
            <span>Инциденты</span>
            <span className="nav-count">{items.length}</span>
          </a>
          <a className="nav-link" href="#new-incident">
            <span className="nav-icon" aria-hidden="true">＋</span>
            <span>Новая запись</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-meta-label">API ENDPOINT</div>
          <code className="sidebar-endpoint">{API_LABEL}</code>
          <div className="sidebar-tech">React <span>·</span> NestJS</div>
        </div>
      </aside>

      <main className="main-column" id="top">
        <header className="topbar">
          <div className="breadcrumb">
            <span>SOC</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Инциденты</strong>
          </div>
          <button
            className="refresh-button"
            type="button"
            onClick={() => void loadItems()}
            disabled={isLoading}
          >
            <span aria-hidden="true">↻</span>
            {isLoading ? 'Загрузка...' : 'Обновить список'}
          </button>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="page-overline">МОНИТОРИНГ БЕЗОПАСНОСТИ</div>
              <h1>Журнал инцидентов</h1>
              <p>Регистрация и просмотр событий информационной безопасности.</p>
            </div>
            <div className="page-endpoint">
              <span>API</span>
              <code>{API_LABEL}</code>
            </div>
          </section>

          <section className="summary-strip" aria-label="Сводка инцидентов">
            <div className="summary-item">
              <span className="summary-value">{items.length}</span>
              <span className="summary-label">Всего</span>
            </div>
            <div className="summary-item summary-high">
              <span className="summary-value">{highCount}</span>
              <span className="summary-label">Высокая критичность</span>
            </div>
            <div className="summary-item summary-medium">
              <span className="summary-value">{mediumCount}</span>
              <span className="summary-label">Средняя критичность</span>
            </div>
            <div className="summary-item summary-low">
              <span className="summary-value">{lowCount}</span>
              <span className="summary-label">Низкая критичность</span>
            </div>
          </section>

          <div className="workspace-grid">
            <section className="workspace-panel queue-panel" id="incident-list">
              <div className="panel-heading">
                <div>
                  <h2>Очередь инцидентов</h2>
                  <p>Зарегистрированные события</p>
                </div>
                <span className="queue-count">{filteredItems.length} <span>/ {items.length}</span></span>
              </div>

              <div className="filters-row">
                <label className="search-field">
                  <span className="visually-hidden">Поиск по инцидентам</span>
                  <span className="search-icon" aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    placeholder="Поиск по названию или описанию"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </label>
                <label className="severity-select">
                  <span className="visually-hidden">Фильтр по критичности</span>
                  <select
                    value={severityFilter}
                    onChange={(event) => setSeverityFilter(event.target.value as Severity | 'all')}
                  >
                    <option value="all">Все уровни</option>
                    <option value="high">Высокий</option>
                    <option value="medium">Средний</option>
                    <option value="low">Низкий</option>
                  </select>
                </label>
              </div>

              <IncidentList
                items={filteredItems}
                isLoading={isLoading}
                error={loadError}
                onRetry={() => void loadItems()}
                emptyMessage={hasFilters
                  ? 'По заданным условиям ничего не найдено.'
                  : 'Инцидентов пока нет. Добавьте первую запись через форму.'}
              />
            </section>

            <section className="workspace-panel form-panel" id="new-incident">
              <div className="panel-heading">
                <div>
                  <h2>Новый инцидент</h2>
                  <p>Добавить событие в журнал</p>
                </div>
              </div>
              <IncidentForm onCreate={handleCreate} isSubmitting={isSubmitting} submitError={submitError} />
            </section>
          </div>

          <footer className="app-footer">
            <span>SOC INCIDENT TRACKER</span>
            <span>Данные хранятся в памяти процесса NestJS</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
