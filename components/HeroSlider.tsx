import React, { useState, useEffect, useCallback } from 'react';
import type { Article } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface HeroSliderProps {
  articles: Article[];
  onArticleSelect: (article: Article) => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ articles, onArticleSelect }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = useCallback(() => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? articles.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, articles.length]);

  const goToNext = useCallback(() => {
    const isLastSlide = currentIndex === articles.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, articles.length]);

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };
  
  useEffect(() => {
    if (articles.length > 1) {
      const sliderInterval = setInterval(goToNext, 7000); // Auto-slide every 7 seconds
      return () => clearInterval(sliderInterval);
    }
  }, [currentIndex, articles.length, goToNext]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.onerror = null; // Prevent infinite loop
    e.currentTarget.src = `https://placehold.co/1600x900/1A1A1A/888888?text=Image+Unavailable`;
  };

  if (!articles || articles.length === 0) {
    return <div className="h-[500px] w-full bg-onyx rounded-lg flex items-center justify-center"><p>Loading featured stories...</p></div>;
  }

  const currentArticle = articles[currentIndex];
  
  return (
    <div className="relative h-[500px] w-full text-off-white rounded-lg overflow-hidden shadow-2xl group">
      {articles.map((article, index) => {
        const imageUrl = `https://source.unsplash.com/1600x900/?${encodeURIComponent(article.title)}&sig=${article.id}`;
        return (
         <div 
            key={article.id + index} 
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
         >
            <img 
              src={imageUrl} 
              alt={article.title} 
              className="w-full h-full object-cover" 
              onError={handleImageError}
            />
         </div>
      )})}
      <div 
        className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent cursor-pointer"
        onClick={() => onArticleSelect(currentArticle)}
      ></div>

      <div className="absolute bottom-0 left-0 p-8 w-full">
        <div className="max-w-3xl">
          <span className="bg-vibrant-cyan text-true-black text-xs font-bold uppercase px-2 py-1 rounded">{currentArticle.category}</span>
          <h1 className="font-serif text-3xl md:text-5xl font-bold mt-2 group-hover:text-vibrant-cyan transition-colors cursor-pointer" onClick={() => onArticleSelect(currentArticle)}>
            {currentArticle.title}
          </h1>
          <p className="mt-2 text-lg hidden md:block">{currentArticle.subheading}</p>
        </div>
      </div>
      
      {/* Navigation Arrows */}
      {articles.length > 1 && (
        <>
          <button onClick={goToPrevious} className="absolute top-1/2 left-4 -translate-y-1/2 bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors z-10" aria-label="Previous slide">
            <ChevronLeftIcon />
          </button>
          <button onClick={goToNext} className="absolute top-1/2 right-4 -translate-y-1/2 bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors z-10" aria-label="Next slide">
            <ChevronRightIcon />
          </button>
        </>
      )}

      {/* Indicator Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
        {articles.map((_, slideIndex) => (
          <button 
            key={slideIndex} 
            onClick={() => goToSlide(slideIndex)}
            className={`h-3 w-3 rounded-full transition-colors ${currentIndex === slideIndex ? 'bg-vibrant-cyan' : 'bg-white/50 hover:bg-white/80'}`}
            aria-label={`Go to slide ${slideIndex + 1}`}
          ></button>
        ))}
      </div>
    </div>
  );
};