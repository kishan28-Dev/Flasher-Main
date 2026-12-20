import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { formatCurrency } from "../utils/currencyFormatter";
import { FREE_SHIPPING_FROM, shippingFor } from "../utils/shop";

const CartPage = () => {
  const { cart, loading, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();

  const handleQuantity = async (productId, size, quantity) => {
    const result = await updateQuantity(productId, size, quantity);
    if (!result.success) toast.error(result.message);
  };

  const handleRemove = async (productId, size) => {
    const toastId = toast.loading("Removing item...");
    const result = await removeFromCart(productId, size);
    if (result.success) {
      toast.success(result.message, { id: toastId });
    } else {
      toast.error(result.message, { id: toastId });
    }
  };

  // Only show the full-page loader the first time (not on every quantity change).
  if (loading && !cart) {
      return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading Cart...</div>;
  }
  
  if (!cart || cart.cart.items.length === 0) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center text-center pt-24 px-4">
            <h1 className="text-5xl font-primary tracking-widest">YOUR BAG IS EMPTY</h1>
            <p className="text-gray-400 mt-4">Looks like you haven't added anything to your bag yet.</p>
            <Link to="/" className="mt-8 bg-brand-accent text-white font-bold py-3 px-8 rounded-md hover:bg-opacity-80 transition-all">
                CONTINUE SHOPPING
            </Link>
        </div>
      );
  }

  const shipping = shippingFor(cart.cartTotalPrice);

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
      <div className="container mx-auto">
        <h1 className="text-5xl font-primary tracking-widest text-center uppercase mb-12">Shopping Bag</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.cart.items.map(item => (
              <div key={item._id} className="flex items-center bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                <Link to={`/product/${item.product._id}`}>
                    <img src={item.product.productImage.url} alt={item.product.name} className="w-24 h-32 object-cover rounded-md" />
                </Link>
                <div className="ml-4 flex-grow">
                  <Link to={`/product/${item.product._id}`}>
                    <h2 className="font-bold text-lg hover:text-brand-accent transition-colors">{item.product.name}</h2>
                  </Link>
                  {item.size && <p className="text-gray-400 text-sm">Size: {item.size}</p>}
                  <select
                    value={item.quantity}
                    onChange={(e) => handleQuantity(item.product._id, item.size, Number(e.target.value))}
                    aria-label="Quantity"
                    className="mt-2 bg-gray-800 text-white px-3 py-1 rounded"
                  >
                    {Array.from({ length: Math.max(Math.min(item.product.stock, 10), item.quantity) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>Qty {n}</option>
                    ))}
                  </select>
                  {item.product.stock < item.quantity && (
                    <p className="text-yellow-400 text-sm mt-1">Only {item.product.stock} left. Please lower the quantity.</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">{formatCurrency(item.product.price * item.quantity)}</p>
                  <button onClick={() => handleRemove(item.product._id, item.size)} className="text-sm text-red-500 hover:underline mt-2">Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1 bg-gray-900/50 p-6 rounded-lg border border-gray-800 h-fit">
            <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
            <div className="space-y-4 text-gray-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.cartTotalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? "FREE" : formatCurrency(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-500">Add {formatCurrency(FREE_SHIPPING_FROM - cart.cartTotalPrice)} more for free delivery.</p>
              )}
              <div className="border-t border-gray-700 my-4"></div>
              <div className="flex justify-between font-bold text-white text-xl">
                <span>Total</span>
                <span>{formatCurrency(cart.cartTotalPrice + shipping)}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full mt-6 bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all">
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;