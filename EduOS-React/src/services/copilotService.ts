import type { CopilotRequest, CopilotResponse } from '../types/models';

import { api, accountHeaders } from './api';
const API_URL = api + '/copilot/ask';

export const copilotService = {
  async askQuestion(request: CopilotRequest): Promise<CopilotResponse> {
    const res = await fetch(API_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(35000),
      headers: { ...accountHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!res.ok) {
      throw new Error('Failed to get response');
    }
    return res.json();
  },
};
