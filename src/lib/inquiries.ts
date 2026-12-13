import { products, solutions } from '@/data/catalog';

export interface Inquiry {
  name: string;
  organization: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  website: string;
}

export type InquiryField = Exclude<keyof Inquiry, 'website'>;
type Fields = Partial<Record<InquiryField, string[]>>;

export class SubmissionError extends Error {
  constructor(
    message: string,
    public readonly fields?: Fields,
  ) {
    super(message);
  }
}

const apiOrigin = (
  process.env.NEXT_PUBLIC_API_ORIGIN ??
  (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8000' : '')
).replace(/\/+$/, '');

export async function submitInquiry(
  inquiry: Inquiry,
  demo: boolean,
  key: string,
  token: string,
  signal: AbortSignal,
): Promise<string> {
  const endpoint = demo ? 'demo-requests' : 'enquiries';
  let response: Response;
  try {
    response = await fetch(`${apiOrigin}/api/v1/${endpoint}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      credentials: 'omit',
      body: JSON.stringify({ ...inquiry, turnstile_token: token }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(14000)]),
    });
  } catch {
    throw new SubmissionError(
      'We could not confirm receipt. Please try again. Your entries are still here.',
    );
  }

  const result = await response.json().catch(() => null);
  if (response.ok && result?.ok && typeof result.data?.reference === 'string') {
    return result.data.reference;
  }
  if (response.status === 429) {
    throw new SubmissionError('Too many attempts. Please wait a minute and try again.');
  }
  if (!response.ok && result?.ok === false && typeof result.error?.message === 'string') {
    throw new SubmissionError(result.error.message, result.error.fields);
  }
  throw new SubmissionError('We could not confirm receipt. Please try again.');
}

export const inquiryTopics = [...products, ...solutions].map(({ slug, name }) => ({ slug, name }));
