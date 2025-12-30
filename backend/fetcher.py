import requests
from bs4 import BeautifulSoup
from typing import Optional
import re


class ArticleFetcher:
    
    def __init__(self):
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
    
    def fetch_article(self, url: str) -> Optional[str]:
        '''
        Fetch the article content from the given URL
        '''

        try:
            # Fetch the webpage
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            
            # Parse HTML
            soup = BeautifulSoup(response.content, 'lxml')
            
            # Remove script and style elements
            for script in soup(["script", "style", "nav", "header", "footer", "aside"]):
                script.decompose()
            
            # Extract text from common article containers
            text = self.extract_text(soup)
            
            # Clean the text
            text = self.clean_text(text)
            
            return text if text else None
            
        except requests.RequestException as e:
            print(f"Error while fetching URL: {e}")
            return None
        except Exception as e:
            print(f"Error while processing article: {e}")
            return None
    
    def extract_text(self, soup: BeautifulSoup) -> str:
        '''
        Extract text from the article content.
        '''

        # Try to find article content in common containers
        article_selectors = [
            'article',
            '[role="main"]',
            '.article-content',
            '.post-content',
            '.entry-content',
            'main',
        ]
        
        text_content = []
        
        # Try each selector
        for selector in article_selectors:
            elements = soup.select(selector)
            if elements:
                for element in elements:
                    # Get paragraphs
                    paragraphs = element.find_all(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
                    for p in paragraphs:
                        text = p.get_text().strip()
                        if text:
                            text_content.append(text)
                
                if text_content:
                    break
        
        # Get all paragraphs if no article container found
        if not text_content:
            paragraphs = soup.find_all('p')
            text_content = [p.get_text().strip() for p in paragraphs if p.get_text().strip()]
        
        return ' '.join(text_content)
    
    def clean_text(self, text: str) -> str:
        '''
        Clean the text by removing extra whitespace and special characters
        '''

        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s.,!?;:\-\'\"()]', '', text)
        
        return text.strip()
