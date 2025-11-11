// File: src/pages/SearchPage.jsx

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import SpotlightCard from '../components/SpotlightCard';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');

  const [products, setProducts] = useState([]);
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
        // Your backend is already set up to use the 'keyword' query param!
        const response = await api.get(`/products?keyword=${searchQuery}`);
        if (response.data.success) {
          setProducts(response.data.data.products);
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