import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { Card } from '../common/Card';
import { Input } from '../common/Input';
import { HandymanCard } from './HandymanCard';
import { SearchService } from '../../services/searchService';
import { UserService } from '../../services/userService';
import { useAuthStore } from '../../store/authStore';
import { User } from '../../types';

export const SemanticSearch: React.FC = () => {
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<User & { distance?: number; relevance: number }>>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (query.trim()) {
      setIsSearching(true);
      // Simulate slight delay for better UX
      const timer = setTimeout(() => {
        const allUsers = UserService.getAllUsers();
        const searchResults = SearchService.searchHandymen(
          query,
          allUsers,
          user?.location,
          50 // 50km radius
        );
        setResults(searchResults);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setResults([]);
      setIsSearching(false);
    }
  }, [query, user?.location]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
  };

  return (
    <Card>
      <div className="mb-6">
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-4">
          Find Handymen Near You
        </h2>
        
        <div className="relative">
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Search className="w-5 h-5" />
          </div>
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nearby plumbers, electricians, or carpenters"
            className="pl-12 pr-12 py-3 text-base"
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {isSearching && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-gray-600 mt-2">Searching...</p>
        </div>
      )}

      {!isSearching && query && results.length === 0 && (
        <div className="text-center py-8">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No handymen found</p>
          <p className="text-sm text-gray-500">
            Try searching with different keywords or expand your search area
          </p>
        </div>
      )}

      {!isSearching && results.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600">
              Found <span className="font-semibold">{results.length}</span> handymen
            </p>
          </div>
          
          <div className="space-y-4">
            {results.map((handyman) => (
              <HandymanCard key={handyman.id} handyman={handyman} />
            ))}
          </div>
        </div>
      )}

      {!query && !isSearching && (
        <div className="text-center py-8">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Start searching for skilled professionals</p>
          <p className="text-sm text-gray-500">
            Try searching for "plumber", "electrician", "carpenter", or other skills
          </p>
        </div>
      )}
    </Card>
  );
};
