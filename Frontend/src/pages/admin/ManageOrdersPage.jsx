import { useState, useEffect } from 'react';
import { useOrder } from '../../context/OrderContext';
import toast from 'react-hot-toast';

const ManageOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { getAllOrders, updateOrderStatus } = useOrder();

    const fetchOrders = async () => {
        setLoading(true);
        const result = await getAllOrders();
        if (result.success) {
            setOrders(result.orders);
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        const toastId = toast.loading('Updating status...');
        const result = await updateOrderStatus(orderId, newStatus);
        if (result.success) {
            toast.success(result.message, { id: toastId });
            fetchOrders(); // Refresh the list
        } else {
            toast.error(result.message, { id: toastId });
        }
    };
    
    if (loading) return <div>Loading orders...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-6">Manage Orders</h1>
            <div className="overflow-x-auto rounded-lg border border-gray-800">
                <table className="min-w-full divide-y-2 divide-gray-800 bg-gray-900/50 text-sm">
                    <thead className="text-left">
                        <tr>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Order ID</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Customer</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Date</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Total</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {orders.map(order => (
                            <tr key={order._id}>
                                <td className="whitespace-nowrap px-4 py-2 font-mono text-gray-400">{order._id}</td>
                                <td className="whitespace-nowrap px-4 py-2">{order.owner.fullName}</td>
                                <td className="whitespace-nowrap px-4 py-2 text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td className="whitespace-nowrap px-4 py-2">₹{order.totalPrice.toFixed(2)}</td>
                                <td className="whitespace-nowrap px-4 py-2">
                                    <select 
                                        value={order.orderStatus}
                                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                        className="bg-gray-700 p-1 rounded-md text-white focus:ring-brand-accent"
                                    >
                                        <option value="Processing">Processing</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageOrdersPage;