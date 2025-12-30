import { useState } from 'react';
import { UrlInput } from './components/UrlInput';
import { WordCloud3D } from './components/WordCloud3D';
import { analyzeArticle } from './api';
import type { WordData, AnalyzeResponse } from './types';
import './App.css';

type Pattern = '3d-random' | 'sphere' | 'helix' | 'cube' | 'cylinder' | 'wave' | 'torus' | 'galaxy' | 'dna';

// Cache type
type CacheKey = string;
type Cache = Map<CacheKey, AnalyzeResponse>;

function App() {
    const [words, setWords] = useState<WordData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);
    const [selectedPattern, setSelectedPattern] = useState<Pattern>('3d-random');
    const [wordCount, setWordCount] = useState(50);
    const [cache] = useState<Cache>(new Map());
    const [isFromCache, setIsFromCache] = useState(false);

    const getCacheKey = (url: string, count: number): CacheKey => {
        return `${url}|${count}`;
    };

    const handleAnalyze = async (url: string, count: number) => {
        const cacheKey = getCacheKey(url, count);

        // Check cache first
        const cachedResult = cache.get(cacheKey);
        if (cachedResult) {
            setWords(cachedResult.words);
            setAnalyzedUrl(url);
            setIsFromCache(true);
            setError(null);
            return;
        }

        // Not in cache, make API call
        setLoading(true);
        setError(null);
        setWords([]);
        setAnalyzedUrl(null);
        setIsFromCache(false);

        try {
            const result = await analyzeArticle(url, count);
            setWords(result.words);
            setAnalyzedUrl(url);

            // Store in cache
            cache.set(cacheKey, result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const patterns: { value: Pattern; label: string }[] = [
        { value: '3d-random', label: 'Random Cloud' },
        { value: 'sphere', label: 'Sphere' },
        { value: 'helix', label: 'Helix' },
        { value: 'cube', label: 'Cube' },
        { value: 'cylinder', label: 'Cylinder' },
        { value: 'wave', label: 'Wave' },
        { value: 'torus', label: 'Torus' },
        { value: 'galaxy', label: 'Galaxy' },
        { value: 'dna', label: 'DNA' },
    ];

    return (
        <div className="app">
            <UrlInput
                onAnalyze={handleAnalyze}
                loading={loading}
                compact={words.length > 0}
                wordCount={wordCount}
                onWordCountChange={setWordCount}
            />

            {loading && (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Analyzing article...</p>
                </div>
            )}

            {error && (
                <div className="error-container">
                    <h3>Error</h3>
                    <p>{error}</p>
                </div>
            )}

            {words.length > 0 && !loading && (
                <div className="results-container">
                    {isFromCache && (
                        <div className="cache-indicator">
                            ⚡ Using cached results
                        </div>
                    )}

                    <h2>Word Cloud Results</h2>
                    {analyzedUrl && <p className="analyzed-url">From: {analyzedUrl}</p>}
                    <p className="word-count">{words.length} keywords extracted</p>

                    <div className="pattern-selector">
                        <label>3D Pattern:</label>
                        <div className="pattern-options">
                            {patterns.map((pattern) => (
                                <label key={pattern.value} className="pattern-option">
                                    <input
                                        type="radio"
                                        name="pattern"
                                        value={pattern.value}
                                        checked={selectedPattern === pattern.value}
                                        onChange={(e) => setSelectedPattern(e.target.value as Pattern)}
                                    />
                                    <span>{pattern.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <WordCloud3D words={words} pattern={selectedPattern} />
                    <div className="instructions">
                        <p>🖱️ Drag to rotate • 🔍 Scroll to zoom • ✋ Right-click to pan</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
