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
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SOC Tracker — главная">
          <span className="brand-mark">S</span>
          <span><strong>SOC TRACKER</strong><small>SECURITY OPERATIONS CENTER</small></span>
        </a>
        <div className="topbar-status"><span className="status-dot" />Система учёта SOC</div>
      </header>

      <section className="page-heading">
        <div>
          <p className="eyebrow">МОНИТОРИНГ И РЕАГИРОВАНИЕ</p>
          <h1>Инциденты безопасности</h1>
          <p className="page-description">Единый список событий, требующих внимания команды SOC.</p>
        </div>
        <div className="api-indicator"><span className="api-indicator-dot" />API · {API_LABEL}</div>
      </section>

      <section className="metrics-grid" aria-label="Сводка инцидентов">
        <article className="metric-card">
          <span className="metric-label">Всего инцидентов</span>
          <strong>{items.length}</strong>
          <span className="metric-footnote">В текущей сессии сервера</span>
        </article>
        <article className="metric-card metric-high">
          <span className="metric-label">Критические</span>
          <strong>{highCount}</strong>
          <span className="metric-footnote">Высокий уровень</span>
        </article>
        <article className="metric-card metric-medium">
          <span className="metric-label">Средний уровень</span>
          <strong>{mediumCount}</strong>
          <span className="metric-footnote">Требуют проверки</span>
        </article>
        <article className="metric-card metric-low">
          <span className="metric-label">Низкий уровень</span>
          <strong>{lowCount}</strong>
          <span className="metric-footnote">Информационные события</span>
        </article>
      </section>

      <div className="content-grid">
        <section className="panel form-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">НОВАЯ ЗАПИСЬ</p><h2>Добавить инцидент</h2></div>
            <span className="panel-icon" aria-hidden="true">＋</span>
          </div>
          <IncidentForm onCreate={handleCreate} isSubmitting={isSubmitting} submitError={submitError} />
        </section>

        <section className="panel incidents-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">ЖУРНАЛ СОБЫТИЙ</p><h2>Последние инциденты</h2></div>
            <span className="record-count">{filteredItems.length} / {items.length}</span>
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
      </div>

      <footer className="app-footer">
        <span>SOC INCIDENT TRACKER</span>
        <span>Учебный проект · React + NestJS · данные хранятся в памяти</span>
      </footer>
    </main>
  );
}

export default App;
