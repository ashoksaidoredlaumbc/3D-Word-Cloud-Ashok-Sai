from sklearn.feature_extraction.text import TfidfVectorizer
from typing import List, Dict
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
import re


class TopicAnalyzer:
    
    def __init__(self):
        # Download required NLTK data
        try:
            nltk.data.find('tokenizers/punkt')
        except LookupError:
            nltk.download('punkt', quiet=True)
        
        try:
            nltk.data.find('corpora/stopwords')
        except LookupError:
            nltk.download('stopwords', quiet=True)
        
        # Initialize stopwords
        self.stop_words = set(stopwords.words('english'))
        
        # Add common web/article stopwords
        self.stop_words.update([
            'said', 'says', 'would', 'could', 'also', 'may', 'might',
            'one', 'two', 'three', 'first', 'second', 'last',
            'new', 'old', 'good', 'bad', 'big', 'small',
            'get', 'got', 'make', 'made', 'take', 'took',
            'go', 'went', 'come', 'came', 'know', 'think',
            'see', 'saw', 'want', 'use', 'used', 'find',
            'give', 'tell', 'ask', 'work', 'seem', 'feel',
            'try', 'leave', 'call'
        ])
    
    def analyze(self, text: str, max_words: int = 50) -> List[Dict[str, float]]:
        '''
        Analyze the text and return the most relevant keywords
        '''
        if not text or len(text.strip()) < 50:
            return []
        
        try:
            # Preprocess text
            processed_text = self.preprocess_text(text)
            
            if not processed_text:
                return []
            
            # Create TF-IDF vectorizer
            vectorizer = TfidfVectorizer(
                max_features=max_words * 2,  # Get more initially for filtering
                stop_words=list(self.stop_words),
                ngram_range=(1, 2),  # Include both single words and bigrams
                token_pattern=r'\b[a-zA-Z]{3,}\b'  # Words with at least 3 letters
            )
            
            # Fit and transform
            tfidf_matrix = vectorizer.fit_transform([processed_text])
            
            # Get feature names and scores
            feature_names = vectorizer.get_feature_names_out()
            scores = tfidf_matrix.toarray()[0]
            
            # Create word-score pairs
            word_scores = [
                {'word': word, 'weight': float(score)}
                for word, score in zip(feature_names, scores)
                if score > 0
            ]
            
            # Sort by weight and get top words
            word_scores.sort(key=lambda x: x['weight'], reverse=True)
            
            # Filter and normalize
            top_words = word_scores[:max_words]
            
            # Normalize weights to 0-1 range
            if top_words:
                max_weight = top_words[0]['weight']
                if max_weight > 0:
                    for word_data in top_words:
                        word_data['weight'] = round(word_data['weight'] / max_weight, 3)
            
            return top_words
            
        except Exception as e:
            print(f"Error while analyzing text: {e}")
            return []
    
    def preprocess_text(self, text: str) -> str:
        '''
        Preprocess the text by removing URLs, email addresses, numbers, and extra whitespace
        '''
        # Convert to lowercase
        text = text.lower()
        
        # Remove URLs
        text = re.sub(r'http\S+|www\S+', '', text)
        
        # Remove email addresses
        text = re.sub(r'\S+@\S+', '', text)
        
        # Remove numbers
        text = re.sub(r'\d+', '', text)
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        return text.strip()
