from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import List, Dict
from fetcher import ArticleFetcher
from analyzer import TopicAnalyzer

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
fetcher = ArticleFetcher()
analyzer = TopicAnalyzer()


# Request and Response Models
class AnalyzeRequest(BaseModel):
    url: str
    max_words: int = 50


class WordData(BaseModel):
    word: str
    weight: float


class AnalyzeResponse(BaseModel):
    words: List[WordData]
    url: str
    word_count: int


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_article(request: AnalyzeRequest):
    '''
    Analyze an article and return the most relevant keywords
    '''

    try:
        # Fetch article content
        text = fetcher.fetch_article(request.url)
        
        if not text:
            raise HTTPException(
                status_code=400,
                detail="We couldn't access the article at this URL. Please check that the URL is correct and the article is publicly accessible."
            )
        
        # Analyze text and get keywords
        words = analyzer.analyze(text, max_words=request.max_words)
        
        if not words:
            raise HTTPException(
                status_code=400,
                detail="We couldn't find enough meaningful keywords in this article. The article might be too short or contain mostly common words. Please try a different article with more substantial content."
            )
        
        return AnalyzeResponse(
            words=words,
            url=request.url,
            word_count=len(words)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"We encountered an unexpected error while analyzing your article. Please try again with a different article. Technical details: {str(e)}"
        )
