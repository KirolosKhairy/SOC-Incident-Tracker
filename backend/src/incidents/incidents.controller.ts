import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import type { CreateIncidentInput, Severity } from './incident.types';

const ALLOWED_SEVERITIES: Severity[] = ['low', 'medium', 'high'];

@Controller('items')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get()
  findAll() {
    return this.incidentsService.findAll();
  }

  @Post()
  create(@Body() body: unknown) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new BadRequestException('Тело запроса должно быть JSON-объектом.');
    }

    const payload = body as Record<string, unknown>;
    const title =
      typeof payload.title === 'string' ? payload.title.trim() : '';

    if (!title) {
      throw new BadRequestException('Поле title обязательно и не может быть пустым.');
    }
    if (title.length > 120) {
      throw new BadRequestException('Заголовок не должен быть длиннее 120 символов.');
    }

    let description = '';
    if (payload.description !== undefined) {
      if (typeof payload.description !== 'string') {
        throw new BadRequestException('Поле description должно быть строкой.');
      }
      description = payload.description.trim();
    }
    if (description.length > 500) {
      throw new BadRequestException('Описание не должно быть длиннее 500 символов.');
    }

    const severity = payload.severity === undefined ? 'medium' : payload.severity;
    if (
      typeof severity !== 'string' ||
      !ALLOWED_SEVERITIES.includes(severity as Severity)
    ) {
      throw new BadRequestException(
        'Поле severity должно иметь значение low, medium или high.',
      );
    }

    const input: CreateIncidentInput = {
      title,
      description,
      severity: severity as Severity,
    };

    return this.incidentsService.create(input);
  }
}
