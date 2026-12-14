import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './models';

function hasApiMessage(value: unknown): value is ApiError & { mensagem: string } {
  return typeof value === 'object'
    && value !== null
    && 'mensagem' in value
    && typeof value.mensagem === 'string'
    && value.mensagem.trim().length > 0;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    return hasApiMessage(error.error) ? error.error.mensagem : fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
