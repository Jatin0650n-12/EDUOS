import type { RecommendationResponse, StudentRecommendationRequest } from '../types/models';

const ML_LAYER_URL = 'https://eduos-ml.onrender.com/recommend';

export const recommendationService = {
  async getRecommendedResources(
    studentData: StudentRecommendationRequest
  ): Promise<RecommendationResponse> {
    const res = await fetch(ML_LAYER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch recommended resources');
    }
    return res.json();
  },
};
