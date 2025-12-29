import { useState } from 'react';
import { UrlInput } from './components/UrlInput';
import { analyzeArticle } from './api';
import './App.css';

function App() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async (url: string) => {
        setLoading(true);
        setError(null);

        try {
            const result = await analyzeArticle(url);
            console.log('Analysis result:', result);
            // We'll display the 3D word cloud in the next step
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">
            <UrlInput onAnalyze={handleAnalyze} loading={loading} />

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
        </div>
    );
}

export default App;
