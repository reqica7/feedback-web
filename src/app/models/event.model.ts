export interface EventFormField {
  fieldId: string;
  label: string;
  type: string;
  options: Record<string, unknown> | null;
  required: boolean;
}

export interface EventSummary {
  id: string;
  name: string;
  eventId: string | null;
  eventToken: string;
  workOrderId: string | null;
  createdDate: string;
}

export interface EventDetail extends EventSummary {
  formFields: EventFormField[];
}

export interface FeedbackPayload {
  answers: {
    fieldId: string;
    value: string;
  }[];
}

export interface FeedbackResponse {
  responseId: string;
  submissionDate: string;
  answers: {
    answerId: string;
    fieldId?: string;
    value: string;
    field: {
      label: string;
      type: string;
    };
  }[];
  event?: {
    name: string;
    eventId: string | null;
  };
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
  expiresAt: string;
}
