import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currencyFormatter';
import { shippingFor } from '../utils/shop';

const inputClass =
  'w-full bg-gray-800 text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent';

const FIELDS = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Mobile number (10 digits)', autoComplete: 'tel', inputMode: 'numeric', pattern: '[6-9][0-9]{9}', maxLength: 10 },
  { name: 'address', label: 'Address (house no., street, area)', autoComplete: 'street-address', wide: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State', autoComplete: 'address-level1' },
  { name: 'pinCode', label: 'Pincode', autoComplete: 'postal-code', inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6 },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
];

const CheckoutPage = () => {
  const { cart, cartItemCount, loading: cartLoading, fetchCart } = useCart();
  const { createOrder } = useOrder();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(false); // stops the "empty cart" redirect after a successful order

  const [shippingInfo, setShippingInfo] = useState({
    fullName: user?.fullName || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pinCode: '',
  });

  const handleChange = (e) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading('Placing your order...');

    const result = await createOrder(shippingInfo);

    if (result.success) {
      setPlaced(true);
      toast.success(result.message, { id: toastId });
      navigate('/orders');
      fetchCart(); // the cart is now empty
      return;
    }
    toast.error(result.message, { id: toastId });
    await fetchCart(); // stock may have changed, so show the latest cart
    setLoading(false);
  };

  if (cartLoading && !cart) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;
  }

  // The old code called navigate() while rendering, which React warns about.
  // <Navigate> is the correct way to redirect from inside a page.
  if (placed) return null;
  if (cartItemCount === 0 && !loading) {
    return <Navigate to="/cart" replace />;
  }

  const itemsTotal = cart?.cartTotalPrice || 0;
  const shipping = shippingFor(itemsTotal);

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
      <div className="container mx-auto">
        <h1 className="text-5xl font-primary tracking-widest text-center uppercase mb-12">Checkout</h1>
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-gray-900/50 p-6 rounded-lg border border-gray-800">
            <h2 className="text-2xl font-bold mb-6">Shipping Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FIELDS.map(({ name, label, wide, ...props }) => (
                <div key={name} className={wide ? 'md:col-span-2' : ''}>
                  <label htmlFor={name} className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
                  <input
                    type="text"
                    id={name}
                    name={name}
                    required
                    value={shippingInfo[name]}
                    onChange={handleChange}
                    className={inputClass}
                    {...props}
                  />
                </div>
              ))}
            </div>
            <h2 className="text-2xl font-bold mt-8 mb-3">Payment</h2>
            <label className="flex items-center gap-3 bg-gray-800 rounded-md p-4">
              <input type="radio" checked readOnly className="accent-brand-accent" />
              <span>Cash on Delivery</span>
            </label>
          </div>

          <div className="lg:col-span-2 h-fit">
            <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-800">
              <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
              <div className="space-y-2">
                {cart?.cart?.items.map((item) => (
                  <div key={item._id} className="flex justify-between items-center text-sm gap-2">
                    <span className="text-gray-300 truncate">
                      {item.product.name} {item.size && <span className="text-gray-500">({item.size})</span>}{' '}
                      <span className="text-gray-500">x{item.quantity}</span>
                    </span>
                    <span className="font-semibold">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-700 my-4"></div>
              <div className="flex justify-between text-gray-300">
                <span>Delivery</span>
                <span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
              </div>
              <div className="flex justify-between font-bold text-white text-xl mt-2">
                <span>Total</span>
                <span>{formatCurrency(itemsTotal + shipping)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-brand-accent text-white font-bold py-4 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'PLACE ORDER'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
