import type { AnalyzeRequest, AnalyzeResponse } from './types';

const API_BASE_URL = 'http://localhost:8000';

export const analyzeArticle = async (url: string): Promise<AnalyzeResponse> => {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url } as AnalyzeRequest),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to analyze article');
    }

    return response.json();
};
