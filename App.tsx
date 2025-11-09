import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CryptoTicker } from './components/CryptoTicker';
import { HeroSlider } from './components/HeroSlider';
import { ArticleCard } from './components/ArticleCard';
import { ArticleView } from './components/ArticleView';
import { fetchNewsForCategory } from './services/geminiService';
import { mockCryptoData } from './services/mockData';
import type { Article, UserProfile } from './types';
import { getProfile, addXp } from './services/userProfileService';

type View = 'home' | 'category' | 'search' | 'article';
type HomepageSections = {
  [key: string]: Article[];
};

const CATEGORIES = ['Crypto', 'Finance', 'Technology', 'Global'];

const SkeletonCard = () => (
    <div className="bg-onyx rounded-lg shadow-lg overflow-hidden flex flex-col animate-pulse">
        <div className="w-full h-48 bg-muted-gray/20"></div>
        <div className="p-6 flex flex-col flex-grow">
            <div className="h-6 w-3/4 bg-muted-gray/20 rounded"></div>
            <div className="h-4 w-full mt-4 bg-muted-gray/20 rounded"></div>
            <div className="h-4 w-5/6 mt-2 bg-muted-gray/20 rounded"></div>
            <div className="h-6 w-1/3 mt-6 bg-muted-gray/20 rounded"></div>
        </div>
    </div>
);

function App() {
  const [homepageSections, setHomepageSections] = useState<HomepageSections>({});
  const [activeArticles, setActiveArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('home');
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [userProfile, setUserProfile] = useState<UserProfile>(getProfile());

  const handleApiError = (e: unknown, context: string) => {
    let errorMessage = `An error occurred while ${context}.`;
    if (e instanceof Error) {
        if (e.message.toLowerCase().includes('quota')) {
            errorMessage = "The daily limit for fetching real-time news has been reached. The app will now use cached data. New stories will be available tomorrow.";
        } else {
            errorMessage = e.message;
        }
    }
    setError(errorMessage);
    console.error(e);
  };

  const loadHomepageData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setView('home');
    setActiveCategory('');
    setSelectedArticle(null);

    try {
      // Make one single, efficient API call for a mix of top stories.
      const topStories = await fetchNewsForCategory('Top Stories in Crypto, Finance, Technology, and Global markets', 12);

      if (topStories && topStories.length > 0) {
        // Organize the fetched articles into sections client-side.
        const newSections: HomepageSections = {};
        CATEGORIES.forEach(category => {
          const categoryArticles = topStories.filter(article => article.category === category);
          if (categoryArticles.length > 0) {
            newSections[category] = categoryArticles;
          }
        });
        setHomepageSections(newSections);
      } else {
        setError("Could not load news. Please try again later.");
        setHomepageSections({});
      }
    } catch (e) {
      handleApiError(e, "fetching news");
      setHomepageSections({});
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);
  
  const handleSelectArticle = (article: Article) => {
    setSelectedArticle(article);
    setView('article');
    window.scrollTo(0, 0);
  };

  const handleNavigation = async (category: string) => {
    setIsLoading(true);
    setError(null);
    setSelectedArticle(null);
    setView('category');
    setActiveCategory(category);
    window.scrollTo(0, 0);
    try {
        const results = await fetchNewsForCategory(category, 9);
        if (results.length > 0) {
            setActiveArticles(results);
        } else {
            setError(`No articles found for "${category}".`);
            setActiveArticles([]);
        }
    } catch(e) {
        handleApiError(e, `fetching news for ${category}`);
        setActiveArticles([]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSelectedArticle(null);
    setView('search');
    setActiveCategory(`Search results for "${query}"`);
    window.scrollTo(0, 0);
    try {
        const searchResults = await fetchNewsForCategory(query, 9);
        if (searchResults.length > 0) {
            setActiveArticles(searchResults);
        } else {
            setError(`No results found for "${query}".`);
            setActiveArticles([]);
        }
    } catch (e) {
        handleApiError(e, "searching");
        setActiveArticles([]);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleQuizComplete = useCallback((xpEarned: number) => {
    if (xpEarned > 0) {
      const updatedProfile = addXp(xpEarned);
      setUserProfile(updatedProfile);
    }
  }, []);
  
  const handleBack = () => {
      setSelectedArticle(null);
      // Logic to return to the previous view, defaulting to home
      if (activeCategory) {
          view === 'search' ? setView('search') : setView('category');
      } else {
          setView('home');
      }
  }

  const heroArticles = view === 'home' 
    ? Object.values(homepageSections).map(section => section[0]).filter(Boolean)
    : [];

  const renderContent = () => {
    if (view === 'article' && selectedArticle) {
      return (
        <ArticleView 
          article={selectedArticle} 
          onBack={handleBack}
          onQuizComplete={handleQuizComplete}
        />
      );
    }
      
    if (isLoading && view === 'home' && Object.keys(homepageSections).length === 0) {
      return (
        <>
            <div className="h-[500px] w-full bg-onyx rounded-lg animate-pulse"></div>
            <div className="mt-16">
                 <div className="h-10 w-1/4 bg-muted-gray/20 rounded mb-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
            </div>
        </>
      );
    }

    if (error && Object.keys(homepageSections).length === 0 && activeArticles.length === 0) {
      return (
        <div className="text-center py-20 bg-onyx rounded-lg">
          <p className="text-red-400 text-lg">{error}</p>
        </div>
      );
    }

    if (view === 'home') {
      return (
        <>
          <HeroSlider articles={heroArticles} onArticleSelect={handleSelectArticle} />
          {CATEGORIES.map(category => (
            homepageSections[category] && (
              <div key={category} className="mt-16">
                 <h2 className="font-serif text-3xl font-bold border-b-2 border-vibrant-cyan pb-2 mb-8">
                  {category} News
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {homepageSections[category].map((article) => (
                    <ArticleCard key={article.id} article={article} onReadMore={() => handleSelectArticle(article)} />
                  ))}
                </div>
              </div>
            )
          ))}
        </>
      );
    }

    // Category or Search View
    return (
        <>
            <h2 className="font-serif text-4xl font-bold mb-8">{activeCategory}</h2>
            {isLoading ? (
                 <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-vibrant-cyan mx-auto"></div>
                 </div>
            ) : error ? (
                <div className="text-center py-20 bg-onyx rounded-lg">
                    <p className="text-red-400 text-lg">{error}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {activeArticles.map((article) => (
                        <ArticleCard key={article.id} article={article} onReadMore={() => handleSelectArticle(article)} />
                    ))}
                </div>
            )}
        </>
    );
  };

  return (
    <div className="bg-true-black min-h-screen font-sans text-off-white">
      <Header 
        onSearch={handleSearch} 
        onNavigate={handleNavigation} 
        onLogoClick={loadHomepageData}
        userProfile={userProfile}
      />
      <CryptoTicker cryptoData={mockCryptoData} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 mt-8 pb-16">
        {renderContent()}
      </main>

      <Footer />
    </div>
  );
}

export default App;