import { http, HttpResponse } from 'msw';
import { resourcesResponse } from '@test/fixtures/resources-response';

export const resourcesHandlers = [
  http.get('*/resources', () => HttpResponse.json(resourcesResponse)),
];
