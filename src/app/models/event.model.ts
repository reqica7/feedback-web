export interface EventSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface FeedbackPayload {
  name: string;
  email: string;
  phone: string;
  description: string;
  rate: number;
}

export interface FeedbackResponse extends FeedbackPayload {
  id: string;
  createdAt: string;
  event: {
    name: string;
    slug: string;
  };
}
