import { apiOrigin } from './api-origin';

export type Job = {
  slug: string;
  title: string;
  summary: string;
  area: string;
  area_label: string;
  kind: string;
  kind_label: string;
  location: string;
  arrangement_label: string;
  deadline: string | null;
  url: string;
};

export type RecruitmentPrivacy = { version: string; retention_days: number; resume_limit_mib: number };
export type Option = [value: string, label: string];
export type ApplicationOptions = { areas: Option[]; employment_types: Option[]; experience_levels: Option[] };
export type Intake = { privacy: RecruitmentPrivacy; options: ApplicationOptions };
export type Openings = Intake & { jobs: Job[]; general_applications: boolean };

const endpoint = `${apiOrigin}/api/v1/recruitment`;
export const rolePageUrl = (job: Job) => `${apiOrigin}${job.url}`;
export const openingsSitemap = `${apiOrigin}/careers-sitemap.xml`;

export class RecruitmentError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string[]>) {
    super(message);
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => null);
  if (response.ok && result?.data) return result.data as T;
  const message = response.status === 429 ? 'Please wait a minute and try again.' :
    result?.error?.message ?? 'We could not complete the request. Please try again.';
  throw new RecruitmentError(message, response.status, result?.error?.fields);
}

async function get<T>(path: string, signal: AbortSignal) {
  const response = await fetch(`${endpoint}/${path}`, {
    credentials: 'omit', signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  return readResponse<T>(response);
}

export const getOpenings = (signal: AbortSignal) => get<Openings>('jobs/', signal);
export const getPosition = (slug: string, signal: AbortSignal) => get<Intake & { job: Job }>(
  `jobs/${encodeURIComponent(slug)}/`, signal,
);

export async function sendApplication(body: FormData, key: string, signal: AbortSignal) {
  const response = await fetch(`${endpoint}/applications/`, {
    method: 'POST', credentials: 'omit', headers: { 'Idempotency-Key': key }, body,
    signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
  });
  return readResponse<{ reference: string }>(response);
}
