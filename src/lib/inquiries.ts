import { products, solutions } from '@/data/catalog';

export interface Inquiry {
  name: string;
  organization: string;
  email: string;
  phone: string;
  interest: string;
  intent: 'project' | 'demo';
  message: string;
}

export interface InquiryGateway {
  submit(inquiry: Inquiry): Promise<{ status: 'preview' | 'sent' }>;
}

export const inquiryGateway: InquiryGateway = {
  async submit() {
    return { status: 'preview' };
  },
};

export const inquiryTopics = [...products, ...solutions].map(({ slug, name }) => ({ slug, name }));
