import type { Incident, Severity } from '../types/incident';

interface IncidentCardProps {
  incident: Incident;
}

const severityLabels: Record<Severity, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Дата неизвестна';

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function IncidentCard({ incident }: IncidentCardProps) {
  return (
    <article className="incident-card">
      <div className={'severity-rail severity-' + incident.severity} />
      <div className="incident-card-content">
        <div className="incident-card-main">
          <div className="incident-card-top">
            <span className={'severity-badge severity-badge-' + incident.severity}>
              <span className="severity-dot" />{severityLabels[incident.severity]}
            </span>
          </div>
          <h3>{incident.title}</h3>
          {incident.description
            ? <p className="incident-description">{incident.description}</p>
            : <p className="incident-description muted-description">Описание не добавлено.</p>}
        </div>
        <div className="incident-card-meta">
          <time className="incident-date" dateTime={incident.createdAt}>{formatDate(incident.createdAt)}</time>
          <span className="incident-id">ID: {incident.id.slice(0, 8)}</span>
        </div>
      </div>
    </article>
  );
}

export default IncidentCard;
