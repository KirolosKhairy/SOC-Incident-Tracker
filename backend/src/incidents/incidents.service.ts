import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateIncidentInput, Incident } from './incident.types';

@Injectable()
export class IncidentsService {
  private readonly items: Incident[] = [];

  findAll(): Incident[] {
    return this.items.map((item) => ({ ...item }));
  }

  create(input: CreateIncidentInput): Incident {
    const incident: Incident = {
      id: randomUUID(),
      title: input.title,
      description: input.description,
      severity: input.severity,
      createdAt: new Date().toISOString(),
    };

    this.items.unshift(incident);
    return { ...incident };
  }
}
