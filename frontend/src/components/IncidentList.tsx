import IncidentCard from './IncidentCard';
import type { Incident } from '../types/incident';

interface IncidentListProps {
  items: Incident[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  emptyMessage: string;
}

function IncidentList({ items, isLoading, error, onRetry, emptyMessage }: IncidentListProps) {
  if (isLoading) {
    return <div className="list-state" role="status"><span className="loading-spinner" /><p>Загружаем инциденты...</p></div>;
  }

  if (error) {
    return (
      <div className="list-state list-state-error" role="alert">
        <span className="state-symbol">!</span>
        <h3>Не удалось загрузить список</h3>
        <p>{error}</p>
        <button className="retry-button" type="button" onClick={onRetry}>Повторить загрузку</button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="list-state">
        <span className="state-symbol state-symbol-empty">—</span>
        <h3>Список пуст</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="incident-table-wrap">
      <table className="incident-table">
        <thead>
          <tr>
            <th scope="col">Критичность</th>
            <th scope="col">Инцидент</th>
            <th scope="col">Дата регистрации</th>
            <th scope="col">ID</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => <IncidentCard key={item.id} incident={item} />)}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentList;
