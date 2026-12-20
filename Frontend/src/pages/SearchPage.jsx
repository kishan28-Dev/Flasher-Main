// File: src/pages/SearchPage.jsx

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import SpotlightCard from '../components/SpotlightCard';
import { formatCurrency } from '../utils/currencyFormatter';

// Shows the filters the AI understood from the sentence, as small chips.
const FilterChips = ({ filters }) => {
  if (!filters) return null;
  const chips = [];
  if (filters.category) chips.push(filters.category.name);
  if (filters.gender) chips.push(filters.gender);
  filters.colors?.forEach((c) => chips.push(c));
  if (filters.minPrice != null) chips.push(`from ${formatCurrency(filters.minPrice)}`);
  if (filters.maxPrice != null) chips.push(`under ${formatCurrency(filters.maxPrice)}`);
  filters.keywords?.forEach((k) => chips.push(`"${k}"`));
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-4">
      {chips.map((chip) => (
        <span key={chip} className="bg-gray-800 text-gray-200 text-sm px-3 py-1 rounded-full capitalize">{chip}</span>
      ))}
    </div>
  );
};

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null); // what the AI understood
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!searchQuery) {
      setProducts([]);
      setLoading(false);
      return;
    }

    const fetchSearchResults = async () => {
      try {
        setLoading(true);
        setError('');
        // Smart search: the AI turns a sentence like "black party wear under 3000"
        // into filters. If the AI is off, the server falls back to simple keyword rules.
        const response = await api.post('/ai/search', { query: searchQuery });
        if (response.data.success) {
          setProducts(response.data.data.products);
          setMeta(response.data.data);
        } else {
          setError('Could not find products matching your search.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch search results.');
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [searchQuery]); // Re-run the effect whenever the search query changes

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4 md:px-8">
      <div className="container mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-primary tracking-widest uppercase">
            Search Results
          </h1>
          {searchQuery && (
            <p className="text-gray-400 mt-2">
              Showing results for: <span className="text-white font-bold">"{searchQuery}"</span>
            </p>
          )}
          {!loading && meta && (
            <>
              {meta.summary && <p className="text-gray-300 mt-3">{meta.summary}</p>}
              <FilterChips filters={meta.filters} />
              {meta.relaxed && products.length > 0 && (
                <p className="text-yellow-400 text-sm mt-3">No exact match, so we loosened some filters. Here are the closest items.</p>
              )}
              <p className="text-gray-500 text-xs mt-2">{meta.usedAi ? 'AI search' : 'Keyword search'}</p>
            </>
          )}
        </header>

        {error ? (
          <div className="text-center py-20">
            <h2 className="text-2xl text-red-500">{error}</h2>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <SpotlightCard>
                  <ProductCard product={product} />
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl text-gray-500">No products found.</h2>
            <p className="text-gray-600">Try a different search term or browse our collections.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;