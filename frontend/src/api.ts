import type { AnalyzeRequest, AnalyzeResponse } from './types';

const API_BASE_URL = 'http://localhost:8000';

export const analyzeArticle = async (url: string, maxWords: number = 50): Promise<AnalyzeResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url, max_words: maxWords } as AnalyzeRequest),
        });

        if (!response.ok) {
            // Try to get error details from response
            try {
                const error = await response.json();

                // Provide user-friendly error messages based on status code
                if (response.status === 400) {
                    throw new Error(error.detail || 'The article URL appears to be invalid or the content could not be accessed. Please check the URL and try again.');
                } else if (response.status === 404) {
                    throw new Error('The article could not be found at the provided URL. Please verify the URL is correct.');
                } else if (response.status === 500) {
                    throw new Error('We encountered an issue while processing your article. This might be due to the article format or content. Please try a different article.');
                } else {
                    throw new Error(error.detail || 'Unable to analyze the article. Please try again or use a different URL.');
                }
            } catch (jsonError) {
                // If JSON parsing fails, provide generic but helpful message
                if (response.status >= 500) {
                    throw new Error('Our server is experiencing issues. Please try again in a moment.');
                } else {
                    throw new Error('Unable to process your request. Please check the article URL and try again.');
                }
            }
        }

        const data = await response.json();

        // Validate response data
        if (!data.words || !Array.isArray(data.words)) {
            throw new Error('We received an unexpected response from the server. Please try analyzing the article again.');
        }

        if (data.words.length === 0) {
            throw new Error('No keywords could be extracted from this article. The article might be too short or contain mostly common words. Please try a different article.');
        }

        return data;
    } catch (err) {
        // Handle network errors with user-friendly message
        if (err instanceof TypeError && err.message.includes('fetch')) {
            throw new Error('Unable to connect to the analysis service. Please check your internet connection and ensure the backend server is running.');
        }
        // Re-throw other errors (they already have user-friendly messages)
        throw err;
    }
};
