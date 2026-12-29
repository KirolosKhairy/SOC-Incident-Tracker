import { useCallback, useEffect, useMemo, useState } from 'react';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';
import type { CreateIncidentInput, Incident, Severity } from './types/incident';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
const API_URL = API_BASE_URL ? `${API_BASE_URL}/items` : '/api/items';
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
        <a className="brand" href="#overview" aria-label="SOC Tracker — главная">
          <span className="brand-mark">S</span>
          <span className="brand-copy">
            <strong>SOC TRACKER</strong>
            <small>SECURITY OPERATIONS</small>
          </span>
        </a>

        <div className="sidebar-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="sidebar-nav" aria-label="Основная навигация">
          <a className="nav-link nav-link-active" href="#overview">
            <span className="nav-icon" aria-hidden="true">▦</span>
            <span>Обзор</span>
          </a>
          <a className="nav-link" href="#incident-list">
            <span className="nav-icon" aria-hidden="true">≡</span>
            <span>Инциденты</span>
            <span className="nav-count">{items.length}</span>
          </a>
          <a className="nav-link" href="#new-incident">
            <span className="nav-icon" aria-hidden="true">＋</span>
            <span>Новый инцидент</span>
          </a>
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-footer">
          <span className="sidebar-footer-label">BACKEND ENDPOINT</span>
          <div className="sidebar-endpoint">
            <span className="endpoint-indicator" />
            <code>{API_LABEL}</code>
          </div>
          <p>Учебный проект · React + NestJS</p>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Рабочее пространство</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Инциденты</strong>
          </div>
          <div className="topbar-right">
            <span className="topbar-tag">SECURITY OPERATIONS</span>
            <span className="topbar-avatar" aria-label="SOC workspace">SO</span>
          </div>
        </header>

        <main className="app-content">
          <section className="page-heading" id="overview">
            <div>
              <p className="eyebrow">SECURITY OPERATIONS / INCIDENT MANAGEMENT</p>
              <h1>Журнал инцидентов</h1>
              <p className="page-description">
                Централизованный список событий, требующих внимания команды SOC.
              </p>
            </div>
            <div className="api-indicator">
              <span className="api-indicator-dot" />
              <span>API endpoint</span>
              <code>{API_LABEL}</code>
            </div>
          </section>

          <section className="metrics-grid" aria-label="Сводка инцидентов">
            <article className="metric-card metric-card-total">
              <div className="metric-card-top">
                <span className="metric-kicker">ОБЩИЙ ОБЪЁМ</span>
                <span className="metric-symbol" aria-hidden="true">▤</span>
              </div>
              <strong>{items.length}</strong>
              <span className="metric-label">Всего инцидентов</span>
            </article>
            <article className="metric-card metric-card-high">
              <div className="metric-card-top">
                <span className="metric-kicker">ПРИОРИТЕТ 01</span>
                <span className="metric-symbol" aria-hidden="true">!</span>
              </div>
              <strong>{highCount}</strong>
              <span className="metric-label">Высокий уровень</span>
            </article>
            <article className="metric-card metric-card-medium">
              <div className="metric-card-top">
                <span className="metric-kicker">ПРИОРИТЕТ 02</span>
                <span className="metric-symbol" aria-hidden="true">◷</span>
              </div>
              <strong>{mediumCount}</strong>
              <span className="metric-label">Средний уровень</span>
            </article>
            <article className="metric-card metric-card-low">
              <div className="metric-card-top">
                <span className="metric-kicker">ПРИОРИТЕТ 03</span>
                <span className="metric-symbol" aria-hidden="true">✓</span>
              </div>
              <strong>{lowCount}</strong>
              <span className="metric-label">Низкий уровень</span>
            </article>
          </section>

          <div className="content-grid">
            <section className="panel incidents-panel" id="incident-list">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">01 / INCIDENT QUEUE</p>
                  <h2>Очередь инцидентов</h2>
                  <p className="panel-description">Последние зарегистрированные события безопасности.</p>
                </div>
                <span className="record-count">
                  <strong>{filteredItems.length}</strong>
                  <span>из {items.length}</span>
                </span>
              </div>

              <div className="filters-row">
                <label className="search-field">
                  <span className="visually-hidden">Поиск по инцидентам</span>
                  <span className="search-icon" aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    placeholder="Поиск по заголовку или описанию..."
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

            <section className="panel form-panel" id="new-incident">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">02 / NEW RECORD</p>
                  <h2>Регистрация инцидента</h2>
                  <p className="panel-description">Добавьте событие в журнал SOC.</p>
                </div>
                <span className="form-heading-icon" aria-hidden="true">＋</span>
              </div>
              <IncidentForm onCreate={handleCreate} isSubmitting={isSubmitting} submitError={submitError} />
              <div className="form-security-note">
                <span className="note-icon" aria-hidden="true">i</span>
                <span>Новая запись будет сохранена в памяти сервера.</span>
              </div>
            </section>
          </div>

          <footer className="app-footer">
            <span>SOC INCIDENT TRACKER</span>
            <span>Учебный проект · React + NestJS · данные хранятся в памяти</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
