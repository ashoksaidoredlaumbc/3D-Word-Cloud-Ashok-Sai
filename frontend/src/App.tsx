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

// Simple word similarity function
const findSimilarWords = (targetWord: string, allWords: string[]): string[] => {
    const target = targetWord.toLowerCase();
    return allWords.filter(word => {
        const w = word.toLowerCase();
        if (w === target) return false;

        // Check if words share a common prefix (at least 4 characters)
        if (target.length >= 4 && w.length >= 4) {
            if (target.substring(0, 4) === w.substring(0, 4)) return true;
        }

        // Check if one word contains the other
        if (target.includes(w) || w.includes(target)) return true;

        return false;
    });
};

function App() {
    const [words, setWords] = useState<WordData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);
    const [selectedPattern, setSelectedPattern] = useState<Pattern>('3d-random');
    const [cache] = useState<Cache>(new Map());
    const [isFromCache, setIsFromCache] = useState(false);
    const [hoverWord, setHoverWord] = useState<{ word: string; weight: number } | null>(null);
    const [displayCount, setDisplayCount] = useState(50);
    const [highlightedWords, setHighlightedWords] = useState<Set<string>>(new Set());

    const getCacheKey = (url: string): CacheKey => {
        return url;
    };

    const handleAnalyze = async (url: string) => {
        const cacheKey = getCacheKey(url);

        const cachedResult = cache.get(cacheKey);
        if (cachedResult) {
            setWords(cachedResult.words);
            setAnalyzedUrl(url);
            setIsFromCache(true);
            setError(null);
            setDisplayCount(50);
            setHighlightedWords(new Set()); // Clear highlights on new analysis
            return;
        }

        setLoading(true);
        setError(null);
        setWords([]);
        setAnalyzedUrl(null);
        setIsFromCache(false);
        setDisplayCount(50);
        setHighlightedWords(new Set());

        try {
            const result = await analyzeArticle(url, 50);
            setWords(result.words);
            setAnalyzedUrl(url);
            cache.set(cacheKey, result);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else if (typeof err === 'string') {
                setError(err);
            } else {
                setError('An unexpected error occurred while analyzing the article');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleWordDoubleClick = (word: string) => {
        const allWords = words.map(w => w.word);
        const similar = findSimilarWords(word, allWords);

        const newHighlighted = new Set<string>();

        if (highlightedWords.has(word)) {
            // If already highlighted, clear all
            setHighlightedWords(new Set());
        } else {
            // Highlight clicked word and similar words
            newHighlighted.add(word);
            similar.forEach(w => newHighlighted.add(w));
            setHighlightedWords(newHighlighted);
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
                compact={loading || words.length > 0}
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
                    <h2>Word Cloud Results</h2>
                    {analyzedUrl && <p className="analyzed-url">From: {analyzedUrl}</p>}
                    <p className="word-count">{words.length} keywords extracted</p>

                    <div className="controls-row">
                        <div className="pattern-selector">
                            <div className="pattern-label">3D Pattern:</div>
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

                        <div className="word-filter">
                            <label htmlFor="display-count">Display top</label>
                            <input
                                type="number"
                                id="display-count"
                                min="1"
                                max="50"
                                value={displayCount}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val) && val >= 1 && val <= 50) {
                                        setDisplayCount(val);
                                    } else if (e.target.value === '') {
                                        setDisplayCount(1);
                                    }
                                }}
                                onBlur={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (isNaN(val) || val < 1) {
                                        setDisplayCount(1);
                                    } else if (val > 50) {
                                        setDisplayCount(50);
                                    }
                                }}
                                className="display-count-input"
                            />
                            <label htmlFor="display-count">words (max 50)</label>
                        </div>
                    </div>

                    <WordCloud3D
                        words={words.slice(0, displayCount)}
                        pattern={selectedPattern}
                        highlightedWords={highlightedWords}
                        onWordDoubleClick={handleWordDoubleClick}
                        onWordHover={(word, weight) => {
                            if (word && weight !== null) {
                                setHoverWord({ word, weight });
                            } else {
                                setHoverWord(null);
                            }
                        }}
                    />

                    {hoverWord && (
                        <div className="word-tooltip">
                            <div><strong>Word:</strong> {hoverWord.word}</div>
                            <div><strong>Weight:</strong> {hoverWord.weight.toFixed(3)}</div>
                            <div><strong>Rank:</strong> #{words.findIndex(w => w.word === hoverWord.word) + 1} of {words.length}</div>
                        </div>
                    )}

                    <div className="instructions">
                        <p>🖱️ Drag to rotate • 🔍 Scroll to zoom • ✋ Right-click to pan</p>
                        <p>💡 Double-click word to highlight similar words</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
