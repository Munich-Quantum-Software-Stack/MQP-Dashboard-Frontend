import { http, HttpResponse } from 'msw';
import { jobsResponse, jobDetailResponse } from '@test/fixtures/jobs-response';

export const jobsHandlers = [
  http.get('*/jobs', () => HttpResponse.json(jobsResponse)),
  http.get('*/jobs/:jobId', ({ params }) => {
    if (params.jobId === jobDetailResponse.job.id) {
      return HttpResponse.json(jobDetailResponse);
    }

    return new HttpResponse(null, { status: 404 });
  }),
];
