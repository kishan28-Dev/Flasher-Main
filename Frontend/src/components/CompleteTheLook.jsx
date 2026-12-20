import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import api from '../api';
import ProductCard from './ProductCard';

// "Complete the look": the AI picks items from our store that go with this product.
const CompleteTheLook = ({ productId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get(`/ai/complete-look/${productId}`)
      .then((response) => !cancelled && setData(response.data.data))
      .catch(() => !cancelled && setData(null)) // optional section: hide it quietly on error
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [productId]);

  const title = (
    <h2 className="text-4xl font-primary tracking-widest uppercase mb-2 flex items-center gap-3">
      <Sparkles className="text-brand-accent" /> Complete the look
    </h2>
  );

  if (loading) {
    return (
      <section className="mt-20">
        {title}
        <p className="text-gray-400 animate-pulse">JARVIS is styling an outfit for you...</p>
      </section>
    );
  }

  const items = (data?.items || []).filter((item) => item.product);
  if (!items.length) return null;

  return (
    <section className="mt-20">
      {title}
      <p className="text-gray-400 mb-8">
        {data.stylingTip || 'Pieces from our store that go well with this one.'}
        {data.usedAi && <span className="ml-2 text-xs text-brand-accent">AI styled</span>}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <div key={item.product._id}>
            <ProductCard product={item.product} />
            <p className="text-sm text-gray-400 mt-2">{item.reason}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CompleteTheLook;
