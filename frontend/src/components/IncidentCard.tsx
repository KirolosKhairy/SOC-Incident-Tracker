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
    <tr>
      <td className="severity-cell">
        <span className={'severity-badge severity-badge-' + incident.severity}>
          <span className="severity-dot" />{severityLabels[incident.severity]}
        </span>
      </td>
      <td className="incident-cell">
        <strong>{incident.title}</strong>
        <span>{incident.description || 'Описание не добавлено.'}</span>
      </td>
      <td className="date-cell">
        <time dateTime={incident.createdAt}>{formatDate(incident.createdAt)}</time>
      </td>
      <td className="id-cell">{incident.id.slice(0, 8)}</td>
    </tr>
  );
}

export default IncidentCard;
