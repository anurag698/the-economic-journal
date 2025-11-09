import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-onyx text-off-white mt-12">
      <div className="container mx-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-serif text-xl font-bold mb-2">The Economic Journal</h3>
            <p className="text-sm text-muted-gray">AI-powered crypto & financial news. Delivering unbiased, accurate, and curated journalism.</p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Categories</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Crypto</a></li>
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Finance</a></li>
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Technology</a></li>
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Global</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-vibrant-cyan transition-colors">Editorial Policy</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Follow Us</h3>
            <div className="flex space-x-4">
              {/* Placeholder for social icons */}
              <a href="#" className="hover:text-vibrant-cyan transition-colors">Twitter</a>
              <a href="#" className="hover:text-vibrant-cyan transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-vibrant-cyan transition-colors">Telegram</a>
            </div>
          </div>
        </div>
        <div className="border-t border-true-black mt-8 pt-6 text-center text-sm text-muted-gray">
          <p>&copy; {new Date().getFullYear()} The Economic Journal. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};