import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Stars = ({ value, onChange, size = 18 }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        disabled={!onChange}
        onClick={() => onChange?.(n)}
        aria-label={`${n} star${n > 1 ? 's' : ''}`}
        className={onChange ? 'cursor-pointer' : 'cursor-default'}
      >
        <Star size={size} className={n <= value ? 'fill-brand-accent text-brand-accent' : 'text-gray-600'} />
      </button>
    ))}
  </div>
);

// Shows reviews for a product. Logged-in buyers whose order was delivered can write one
// (the server checks this). The backend for reviews already existed; this is its screen.
const ReviewSection = ({ productId, onChanged }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () =>
    api.get(`/reviews/product/${productId}`)
      .then((response) => setReviews(response.data.data))
      .catch(() => setReviews([]));

  useEffect(() => { load(); }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const mine = reviews.find((review) => review.user?._id === user?._id);

  const submit = async (event) => {
    event.preventDefault();
    if (!rating) return toast.error('Please choose a star rating.');
    setSaving(true);
    try {
      await api.post('/reviews', { productId, rating, comment });
      toast.success('Thanks for your review!');
      setRating(0);
      setComment('');
      await load();
      onChanged?.();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save your review.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted');
      await load();
      onChanged?.();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete the review.');
    }
  };

  return (
    <section className="mt-20 max-w-3xl">
      <h2 className="text-4xl font-primary tracking-widest uppercase mb-6">Reviews ({reviews.length})</h2>

      {isAuthenticated && (
        <form onSubmit={submit} className="bg-gray-900/50 border border-gray-800 rounded-lg p-5 mb-8 space-y-3">
          <p className="font-semibold">{mine ? 'Update your review' : 'Write a review'}</p>
          <Stars value={rating} onChange={setRating} size={24} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="How was the fit, fabric and colour?"
            className="w-full bg-gray-800 text-white p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-gray-500">Only customers who received this item can review it.</p>
            <button disabled={saving} className="bg-brand-accent text-white font-bold py-2 px-6 rounded-md disabled:opacity-50">
              {saving ? 'Saving...' : 'Submit'}
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="text-gray-500">No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="border-b border-gray-800 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{review.user?.fullName || 'Customer'}</span>
                  <Stars value={review.rating} />
                </div>
                {(review.user?._id === user?._id || user?.role === 'ADMIN') && (
                  <button onClick={() => remove(review._id)} className="text-gray-500 hover:text-red-400" aria-label="Delete review">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              {review.comment && <p className="text-gray-300 mt-2">{review.comment}</p>}
              <p className="text-xs text-gray-600 mt-1">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ReviewSection;
