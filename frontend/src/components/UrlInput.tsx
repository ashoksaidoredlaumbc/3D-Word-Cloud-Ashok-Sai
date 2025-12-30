import { useState, type FormEvent } from 'react';
import './UrlInput.css';

interface UrlInputProps {
    onAnalyze: (url: string) => void;
    loading: boolean;
    compact?: boolean;
}

const sampleArticles = [
    { title: 'Tech', url: 'https://www.theverge.com/2024/1/9/24030667/ces-2024-tech-ai-robots-cars' },
    { title: 'Science', url: 'https://www.scientificamerican.com/article/what-is-spacetime-really-made-of/' },
    { title: 'Business', url: 'https://www.forbes.com/sites/bernardmarr/2024/01/08/the-10-biggest-business-trends-for-2024/' },
];

export const UrlInput = ({ onAnalyze, loading, compact = false }: UrlInputProps) => {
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
        <div className={`url-input-container ${compact ? 'compact' : ''}`}>
            <h1>3D Word Cloud Analyzer</h1>
            <p className="subtitle">Transform any article into an interactive 3D word cloud</p>

            <form onSubmit={handleSubmit} className="url-form">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter article URL..."
                    required
                    disabled={loading}
                    className="url-input"
                />
                <button type="submit" className="analyze-button" disabled={loading}>
                    {loading ? 'Analyzing...' : 'Analyze'}
                </button>
            </form>

            <div className="sample-links">
                <p>Or try a sample article:</p>
                <div className="sample-buttons">
                    {sampleArticles.map((article) => (
                        <button
                            key={article.url}
                            onClick={() => handleSampleClick(article.url)}
                            disabled={loading}
                            className="sample-button"
                        >
                            {article.title}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
