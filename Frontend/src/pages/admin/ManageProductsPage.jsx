import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import ProductFormModal from '../../components/admin/ProductFormModal';

const ManageProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const { 
        getAllProductsAdmin, 
        getAllCategories, 
        createProduct, 
        updateProduct, 
        deleteProduct 
    } = useAuth();
    
    // State for modal and editing
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                getAllProductsAdmin(),
                getAllCategories()
            ]);
            
            if (productsRes.data.success) {
                setProducts(productsRes.data.data.products);
            } else {
                toast.error("Failed to fetch products");
            }

            if (categoriesRes.data.success) {
                setCategories(categoriesRes.data.data);
            } else {
                toast.error("Failed to fetch categories");
            }
        } catch (error) {
            toast.error("An error occurred while fetching data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenCreateModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSubmit = async (formData, productId) => {
        const isEditMode = !!productId;
        const toastId = toast.loading(isEditMode ? 'Updating product...' : 'Creating product...');
        
        try {
            const response = isEditMode
                ? await updateProduct(productId, Object.fromEntries(formData)) // FormData needs conversion for PATCH
                : await createProduct(formData);

            if (response.data.success) {
                toast.success(`Product ${isEditMode ? 'updated' : 'created'} successfully!`, { id: toastId });
                handleCloseModal();
                fetchData(); // Refresh data
            } else {
                toast.error(response.data.message, { id: toastId });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'An error occurred.', { id: toastId });
        }
    };
    
    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            const toastId = toast.loading('Deleting product...');
            try {
                const response = await deleteProduct(productId);
                 if (response.data.success) {
                    toast.success('Product deleted successfully!', { id: toastId });
                    fetchData(); // Refresh data
                } else {
                    toast.error(response.data.message, { id: toastId });
                }
            } catch (error) {
                toast.error(error.response?.data?.message || 'An error occurred.', { id: toastId });
            }
        }
    };

    if (loading) return <div>Loading products...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Manage Products</h1>
                <button onClick={handleOpenCreateModal} className="flex items-center gap-2 bg-brand-accent text-white font-bold py-2 px-4 rounded-md hover:bg-opacity-80 transition-all">
                    <PlusCircle size={20} />
                    New Product
                </button>
            </div>
            
            <div className="overflow-x-auto rounded-lg border border-gray-800">
                <table className="min-w-full divide-y-2 divide-gray-800 bg-gray-900/50 text-sm">
                    <thead className="text-left">
                        <tr>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Product</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Category</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Price</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Stock</th>
                            <th className="px-4 py-2"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {products.map(product => (
                            <tr key={product._id}>
                                <td className="whitespace-nowrap px-4 py-2 flex items-center gap-3">
                                    <img src={product.productImage.url} alt={product.name} className="h-10 w-10 rounded-md object-cover"/>
                                    <span className="font-medium">{product.name}</span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-2 text-gray-400">{product.category.name}</td>
                                <td className="whitespace-nowrap px-4 py-2">${product.price}</td>
                                <td className="whitespace-nowrap px-4 py-2">{product.stock}</td>
                                <td className="whitespace-nowrap px-4 py-2">
                                    <div className="flex gap-2">
                                        <button onClick={() => handleOpenEditModal(product)} className="text-gray-400 hover:text-white"><Edit size={18}/></button>
                                        <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:text-red-400"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ProductFormModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleSubmit}
                product={editingProduct}
                categories={categories}
            />
        </div>
    );
};

export default ManageProductsPage;