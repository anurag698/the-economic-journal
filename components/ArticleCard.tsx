import React from 'react';
import type { Article } from '../types';

interface ArticleCardProps {
  article: Article;
  onReadMore: () => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, onReadMore }) => {
  const imageUrl = `https://source.unsplash.com/800x600/?${encodeURIComponent(article.title)}&sig=${article.id}`;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.onerror = null; // Prevent infinite loop
    e.currentTarget.src = `https://placehold.co/800x600/1A1A1A/888888?text=Image+Unavailable`;
  };

  return (
    <div className="bg-onyx rounded-lg shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <div className="relative">
        <img 
          src={imageUrl} 
          alt={article.title} 
          className="w-full h-48 object-cover" 
          onError={handleImageError}
        />
        <span className="absolute top-2 right-2 bg-vibrant-cyan text-true-black text-xs font-bold uppercase px-2 py-1 rounded">{article.category}</span>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="font-serif text-xl font-bold text-off-white group-hover:text-vibrant-cyan transition-colors">{article.title}</h3>
        <p className="text-muted-gray mt-2 text-sm flex-grow">{article.summary}</p>
        <div className="mt-4">
          <button onClick={onReadMore} className="font-bold text-vibrant-cyan hover:text-opacity-80 transition-colors">
            Read More &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};