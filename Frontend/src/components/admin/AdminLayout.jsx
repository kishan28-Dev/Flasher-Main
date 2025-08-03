import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Users, Package } from 'lucide-react';

const AdminLayout = () => {
    const linkClass = "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-400 transition-all hover:text-white";
    const activeLinkClass = "bg-gray-800 text-white";

    return (
        <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr] bg-black text-white">
            <div className="hidden border-r border-gray-800 bg-gray-900/50 lg:block">
                <div className="flex h-full max-h-screen flex-col gap-2">
                    <div className="flex h-[60px] items-center border-b border-gray-800 px-6">
                        <NavLink to="/admin" className="flex items-center gap-2 font-semibold">
                            <Package className="h-6 w-6 text-brand-accent" />
                            <span className="text-xl font-primary tracking-widest">FLASHER ADMIN</span>
                        </NavLink>
                    </div>
                    <div className="flex-1 overflow-auto py-2">
                        <nav className="grid items-start px-4 text-sm font-medium">
                            <NavLink to="/admin" end className={({isActive}) => `${linkClass} ${isActive ? activeLinkClass : ''}`}>
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </NavLink>
                            <NavLink to="/admin/orders" className={({isActive}) => `${linkClass} ${isActive ? activeLinkClass : ''}`}>
                                <ShoppingBag className="h-4 w-4" />
                                Orders
                            </NavLink>
                            <NavLink to="/admin/products" className={({isActive}) => `${linkClass} ${isActive ? activeLinkClass : ''}`}>
                                <Package className="h-4 w-4" />
                                Products
                            </NavLink>
                             <NavLink to="/admin/users" className={({isActive}) => `${linkClass} ${isActive ? activeLinkClass : ''}`}>
                                <Users className="h-4 w-4" />
                                Customers
                            </NavLink>
                        </nav>
                    </div>
                </div>
            </div>
            <div className="flex flex-col">
                 <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
                    <Outlet />
                 </main>
            </div>
        </div>
    );
};

export default AdminLayout;