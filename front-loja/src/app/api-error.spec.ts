import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from './api-error';

describe('apiErrorMessage', () => {
  it('returns only the backend message, not the error response object', () => {
    const error = new HttpErrorResponse({
      status: 404,
      error: { mensagem: 'Produto não encontrado: 999', data: '2026-12-14T12:00:00' },
    });

    expect(apiErrorMessage(error, 'Falha')).toBe('Produto não encontrado: 999');
  });

  it('uses the fallback when the backend response has no message', () => {
    const error = new HttpErrorResponse({ status: 401, error: null });

    expect(apiErrorMessage(error, 'Faça login novamente.')).toBe('Faça login novamente.');
  });

  it('preserves local validation errors as plain text', () => {
    expect(apiErrorMessage(new Error('A API não confirmou a criação da encomenda.'), 'Falha'))
      .toBe('A API não confirmou a criação da encomenda.');
  });
});
