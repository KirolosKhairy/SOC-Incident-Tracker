import { useState, type FormEvent } from 'react';
import type { CreateIncidentInput, Severity } from '../types/incident';

interface IncidentFormProps {
  onCreate: (input: CreateIncidentInput) => Promise<boolean>;
  isSubmitting: boolean;
  submitError: string | null;
}

function IncidentForm({ onCreate, isSubmitting, submitError }: IncidentFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<Severity>('medium');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      setValidationError('Введите заголовок инцидента.');
      return;
    }
    if (normalizedTitle.length > 120) {
      setValidationError('Заголовок не должен быть длиннее 120 символов.');
      return;
    }

    setValidationError(null);
    const created = await onCreate({
      title: normalizedTitle,
      description: description.trim(),
      severity,
    });

    // Поля очищаются только после успешного ответа сервера.
    if (created) {
      setTitle('');
      setDescription('');
      setSeverity('medium');
    }
  }

  return (
    <form className="incident-form" onSubmit={handleSubmit} noValidate>
      <label className="form-label" htmlFor="incident-title">
        Заголовок <span className="required-mark">*</span>
      </label>
      <input
        id="incident-title"
        className="form-control"
        type="text"
        maxLength={120}
        placeholder="Например, подозрительная авторизация"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        aria-invalid={Boolean(validationError)}
        aria-describedby={validationError ? 'form-error' : undefined}
      />

      <label className="form-label" htmlFor="incident-description">Описание</label>
      <textarea
        id="incident-description"
        className="form-control form-textarea"
        rows={4}
        maxLength={500}
        placeholder="Кратко опишите, что произошло..."
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />

      <label className="form-label" htmlFor="incident-severity">Уровень критичности</label>
      <select
        id="incident-severity"
        className="form-control"
        value={severity}
        onChange={(event) => setSeverity(event.target.value as Severity)}
      >
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>

      {validationError && <p className="form-message form-message-error" id="form-error" role="alert">{validationError}</p>}
      {submitError && <p className="form-message form-message-error" role="alert">{submitError}</p>}

      <button className="submit-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Отправка...' : '＋ Добавить инцидент'}
      </button>
      <p className="form-hint">Поля со звёздочкой обязательны для заполнения.</p>
    </form>
  );
}

export default IncidentForm;
