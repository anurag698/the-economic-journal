import React, { useState, useEffect } from 'react';
import type { Article, QuizQuestion } from '../types';
import { generateQuizForArticle } from '../services/geminiService';
import { Quiz } from './Quiz';

interface ArticleViewProps {
  article: Article;
  onBack: () => void;
  onQuizComplete: (xpEarned: number) => void;
}

const ArticleSkeleton = () => (
    <div className="animate-pulse max-w-4xl mx-auto">
        <div className="h-6 bg-muted-gray/20 rounded w-1/4 mb-8"></div>
        <div className="h-10 bg-muted-gray/20 rounded w-3/4 mb-4"></div>
        <div className="h-6 bg-muted-gray/20 rounded w-1/2 mb-8"></div>
        <div className="h-96 bg-muted-gray/20 rounded-lg w-full mb-8"></div>
        <div className="space-y-4">
            <div className="h-4 bg-muted-gray/20 rounded w-full"></div>
            <div className="h-4 bg-muted-gray/20 rounded w-full"></div>
            <div className="h-4 bg-muted-gray/20 rounded w-5/6"></div>
        </div>
        <div className="mt-8 space-y-4">
            <div className="h-4 bg-muted-gray/20 rounded w-full"></div>
            <div className="h-4 bg-muted-gray/20 rounded w-full"></div>
            <div className="h-4 bg-muted-gray/20 rounded w-full"></div>
            <div className="h-4 bg-muted-gray/20 rounded w-1/2"></div>
        </div>
    </div>
);


export const ArticleView: React.FC<ArticleViewProps> = ({ article, onBack, onQuizComplete }) => {
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [isLoadingQuiz, setIsLoadingQuiz] = useState(true);
    const [quizError, setQuizError] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchQuiz = async () => {
            if (!article) return;
            setIsLoadingQuiz(true);
            setQuizError(null);
            try {
                const questions = await generateQuizForArticle(article);
                setQuizQuestions(questions);
            } catch (e) {
                console.error(e);
                setQuizError("Sorry, we couldn't generate a quiz for this article. Please try again later.");
            } finally {
                setIsLoadingQuiz(false);
            }
        };
        fetchQuiz();
    }, [article]);
    
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        e.currentTarget.onerror = null; // Prevent infinite loop
        e.currentTarget.src = `https://placehold.co/1200x600/1A1A1A/888888?text=Image+Unavailable`;
    };

    if (!article) {
        return <ArticleSkeleton />;
    }

    const imageUrl = `https://source.unsplash.com/1200x600/?${encodeURIComponent(article.title)}&sig=${article.id}`;
    
    // Simple markdown to HTML - for a real app, use a library like 'marked' or 'react-markdown'
    const renderMarkdown = (text: string) => {
        if (!text) return null;
        const paragraphs = text.split('\n').filter(p => p.trim() !== '');
        return paragraphs.map((p, index) => {
            if (p.startsWith('## ')) {
                return <h2 key={index} className="text-2xl font-bold mt-6 mb-3">{p.substring(3)}</h2>;
            }
            return <p key={index} className="mb-4 leading-relaxed">{p}</p>;
        });
    };

    return (
        <div className="max-w-4xl mx-auto">
            <button onClick={onBack} className="text-vibrant-cyan font-bold mb-8 hover:underline">
                &larr; Back to News
            </button>
            
            <article>
                <header>
                    <p className="text-vibrant-cyan font-semibold uppercase">{article.category}</p>
                    <h1 className="font-serif text-4xl md:text-5xl font-bold my-4 leading-tight">{article.title}</h1>
                    <p className="text-muted-gray text-xl mb-6">{article.subheading}</p>
                     <img 
                        src={imageUrl} 
                        alt={article.title} 
                        className="w-full h-auto object-cover rounded-lg shadow-lg mb-8" 
                        onError={handleImageError}
                    />
                </header>

                <div className="prose prose-invert lg:prose-xl max-w-none text-off-white">
                    <div className="bg-onyx p-6 rounded-lg border border-muted-gray/20 mb-8">
                        <h2 className="text-xl font-bold mb-3">Key Points</h2>
                        <ul className="list-disc list-inside space-y-2">
                            {article.summaryPoints.map((point, index) => (
                                <li key={index}>{point}</li>
                            ))}
                        </ul>
                    </div>

                    {renderMarkdown(article.body)}
                </div>

                {article.sources && article.sources.length > 0 && (
                    <div className="mt-12 border-t border-muted-gray/20 pt-6">
                        <h3 className="font-bold text-lg mb-3">Sources</h3>
                        <ul className="list-disc list-inside text-sm space-y-2">
                            {article.sources.map((source, index) => (
                                <li key={index}>
                                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-vibrant-cyan hover:underline">
                                        {source.title || source.uri}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </article>

            <section className="mt-16">
                {isLoadingQuiz ? (
                    <div className="text-center p-8 bg-onyx rounded-lg">
                        <p>Generating a quiz to test your knowledge...</p>
                    </div>
                ) : quizError ? (
                     <div className="text-center p-8 bg-onyx rounded-lg">
                        <p className="text-red-400">{quizError}</p>
                    </div>
                ) : (
                    <Quiz questions={quizQuestions} onQuizComplete={onQuizComplete} />
                )}
            </section>
        </div>
    );
};
