export interface WordData {
    word: string;
    weight: number;
}

export interface AnalyzeResponse {
    words: WordData[];
    url: string;
    word_count: number;
}

export interface AnalyzeRequest {
    url: string;
    max_words?: number;
}
