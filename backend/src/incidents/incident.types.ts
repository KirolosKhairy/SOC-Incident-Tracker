export type Severity = 'low' | 'medium' | 'high';

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  createdAt: string;
}

export interface CreateIncidentInput {
  title: string;
  description: string;
  severity: Severity;
}
