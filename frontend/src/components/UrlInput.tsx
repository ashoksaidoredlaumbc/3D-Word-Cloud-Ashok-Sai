import { useState, type FormEvent } from 'react';
import './UrlInput.css';

interface UrlInputProps {
    onAnalyze: (url: string) => void;
    loading: boolean;
}

const SAMPLE_ARTICLES = [
    'https://www.bbc.com/news/technology',
    'https://techcrunch.com/',
    'https://www.theverge.com/',
];

export const UrlInput = ({ onAnalyze, loading }: UrlInputProps) => {
    const [url, setUrl] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (url.trim()) {
            onAnalyze(url.trim());
        }
    };

    const handleSampleClick = (sampleUrl: string) => {
        setUrl(sampleUrl);
        onAnalyze(sampleUrl);
    };

    return (
        <div className="url-input-container">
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
