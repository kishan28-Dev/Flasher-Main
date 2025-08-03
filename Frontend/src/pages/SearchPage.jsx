import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import SpotlightCard from '../components/SpotlightCard';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('keyword');
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPageLoading, setIsPageLoading] = useState(false);

  useEffect(() => {
    setProducts([]);
    setPage(1);
    setLoading(true);

    const fetchSearchResults = async (pageNum) => {
      pageNum === 1 ? setLoading(true) : setIsPageLoading(true);
      setError('');
      try {
        const response = await api.get(`/products?keyword=${keyword}&page=${pageNum}`);
        if (response.data.success) {
          const { products: newProducts, totalPages: newTotalPages } = response.data.data;
          setProducts(prev => (pageNum === 1 ? newProducts : [...prev, ...newProducts]));
          setTotalPages(newTotalPages);
        } else {
          setError('Could not fetch search results.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch search results.');
      } finally {
        setLoading(false);
        setIsPageLoading(false);
      }
    };
    
    if (keyword) {
      fetchSearchResults(1);
    } else {
      setLoading(false);
    }
  }, [keyword]);

  const loadMoreProducts = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      
      const fetchNextPage = async () => {
          setIsPageLoading(true);
          try {
              const response = await api.get(`/products?keyword=${keyword}&page=${nextPage}`);
              if (response.data.success) {
                  setProducts(prev => [...prev, ...response.data.data.products]);
              }
          } catch(err) {
              console.error("Failed to fetch next page", err);
          } finally {
              setIsPageLoading(false);
          }
      };
      fetchNextPage();
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4 md:px-8">
      <div className="container mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-primary tracking-widest uppercase">Search Results</h1>
          <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
            Showing results for: <span className="text-white font-bold">"{keyword}"</span>
          </p>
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
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product, index) => (
                <motion.div
                  key={product._id + index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (index % 12) * 0.05 }}
                >
                  <SpotlightCard>
                    <ProductCard product={product} />
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-12">
              {page < totalPages && (
                <button
                  onClick={loadMoreProducts}
                  disabled={isPageLoading}
                  className="bg-brand-accent text-white font-bold py-3 px-8 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50"
                >
                  {isPageLoading ? 'Loading...' : 'Load More'}
                </button>
              )}
            </div>
          </>
        ) : (
           <div className="text-center py-20">
             <h2 className="text-2xl text-gray-500">No products found matching your search.</h2>
             <p className="text-gray-600">Try a different keyword.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;