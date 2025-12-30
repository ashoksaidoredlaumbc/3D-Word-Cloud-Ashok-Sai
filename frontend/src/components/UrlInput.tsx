import { useState, type FormEvent, type ChangeEvent } from 'react';
import './UrlInput.css';

interface UrlInputProps {
    onAnalyze: (url: string, wordCount: number) => void;
    loading: boolean;
    compact?: boolean;
    wordCount: number;
    onWordCountChange: (count: number) => void;
}

const SAMPLE_ARTICLES = [
    'https://www.bbc.com/news/technology',
    'https://techcrunch.com/',
    'https://www.theverge.com/',
];

export const UrlInput = ({ onAnalyze, loading, compact = false, wordCount, onWordCountChange }: UrlInputProps) => {
    const [url, setUrl] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (url.trim()) {
            onAnalyze(url.trim(), wordCount);
        }
    };

    const handleSampleClick = (sampleUrl: string) => {
        setUrl(sampleUrl);
        onAnalyze(sampleUrl, wordCount);
    };

    const handleWordCountChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        if (!isNaN(value)) {
            onWordCountChange(Math.min(Math.max(value, 10), 100));
        }
    };

    return (
        <div className={`url-input-container ${compact ? 'compact' : ''}`}>
            <h1>3D Word Cloud Analyzer</h1>
            <p className="subtitle">Visualize article topics in 3D</p>

            <form onSubmit={handleSubmit} className="url-form">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter article URL..."
                    className="url-input"
                    disabled={loading}
                    required
                />
                <button type="submit" className="analyze-button" disabled={loading}>
                    {loading ? 'Analyzing...' : 'Analyze'}
                </button>
            </form>

            <div className="word-count-control">
                <label htmlFor="word-count">Number of words:</label>
                <div className="word-count-inputs">
                    <input
                        type="range"
                        id="word-count-slider"
                        min="10"
                        max="100"
                        step="5"
                        value={wordCount}
                        onChange={handleWordCountChange}
                        disabled={loading}
                        className="word-count-slider"
                    />
                    <input
                        type="number"
                        id="word-count"
                        min="10"
                        max="100"
                        value={wordCount}
                        onChange={handleWordCountChange}
                        disabled={loading}
                        className="word-count-number"
                    />
                </div>
            </div>

            <div className="sample-links">
                <p>Or try a sample article:</p>
                <div className="sample-buttons">
                    {SAMPLE_ARTICLES.map((sampleUrl, index) => (
                        <button
                            key={index}
                            onClick={() => handleSampleClick(sampleUrl)}
                            className="sample-button"
                            disabled={loading}
                        >
                            Sample {index + 1}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
