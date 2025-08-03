import { useState, useEffect } from 'react';

const ProductFormModal = ({ isOpen, onClose, onSubmit, product, categories }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        trending: false
    });
    const [productImage, setProductImage] = useState(null);
    const [preview, setPreview] = useState(null);

    const isEditMode = !!product;

    useEffect(() => {
        if (isEditMode && product) {
            setFormData({
                name: product.name,
                description: product.description,
                price: product.price,
                stock: product.stock,
                category: product.category._id,
                trending: product.trending
            });
            setPreview(product.productImage.url);
        } else {
            // Reset form for create mode
            setFormData({ name: '', description: '', price: '', stock: '', category: '', trending: false });
            setPreview(null);
        }
    }, [product, isEditMode, isOpen]); // Rerun effect when modal opens/closes or product changes

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProductImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = new FormData();
        // Append all text fields
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });
        // Append file if it exists (only for create mode)
        if (productImage) {
            data.append('productImage', productImage);
        }
        onSubmit(data, product?._id);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center">
            <div className="bg-gray-900 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{isEditMode ? 'Edit Product' : 'Create New Product'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-gray-800 p-2 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required rows="3" className="w-full bg-gray-800 p-2 rounded-md"></textarea>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Price</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} required className="w-full bg-gray-800 p-2 rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Stock</label>
                            <input type="number" name="stock" value={formData.stock} onChange={handleChange} required className="w-full bg-gray-800 p-2 rounded-md" />
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-400">Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} required className="w-full bg-gray-800 p-2 rounded-md">
                            <option value="" disabled>Select a category</option>
                            {categories.map(cat => (
                                <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Product Image</label>
                        {/* Note: We don't support updating images this way to keep it simple. Admin would need to delete and recreate. */}
                        {!isEditMode && <input type="file" name="productImage" onChange={handleFileChange} required={!isEditMode} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-brand-accent/20 file:text-brand-accent hover:file:bg-brand-accent/30" />}
                        {preview && <img src={preview} alt="Product preview" className="mt-2 h-32 w-32 object-cover rounded-md" />}
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="trending" name="trending" checked={formData.trending} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent" />
                        <label htmlFor="trending" className="text-sm text-gray-400">Mark as Trending</label>
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 rounded-md bg-gray-700 hover:bg-gray-600">Cancel</button>
                        <button type="submit" className="py-2 px-4 rounded-md bg-brand-accent hover:bg-opacity-80 font-bold">{isEditMode ? 'Save Changes' : 'Create Product'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductFormModal;