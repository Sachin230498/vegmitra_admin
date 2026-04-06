import { Home, Users, Tag, Package, TrendingUp, ShoppingCart, ClipboardList, Truck, FileText, LogOut, X } from 'lucide-react';

import logoImg from "./Logo.jpeg";  // or relative path

export function Sidebar({ currentPage, onPageChange, mobileNumber, onLogout, isOpen, onClose }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'sales', label: 'Sales', icon: TrendingUp },
    { id: 'purchase', label: 'Purchase', icon: ShoppingCart },
    { id: 'order-management', label: 'Order Management', icon: ClipboardList },
    { id: 'delivery-partner', label: 'Delivery Partner', icon: Truck },
    { id: 'reports', label: 'Reports', icon: FileText },
  ];

  const handleItemClick = (page) => {
    onPageChange(page);
    // Close sidebar on mobile after selection
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-[#2C3544] dark:bg-gray-950 text-white
          transform transition-transform duration-300 ease-in-out
          flex flex-col
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <div className="flex items-center gap-2">
            {/* Logo container */}
            <div className="flex items-center justify-center bg-gray-800 ">
              <img
                src={logoImg}
                alt="VegMitra"
                className="w-9 h-9 object-contain rounded-xl"
              />
            </div>

            {/* App name */}
            <span className="text-base font-semibold tracking-wide">
              VegMitra
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded-lg lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 text-left transition-colors
                  ${
                    isActive
                      ? "bg-[#6B7FE8] text-white"
                      : "text-gray-300 hover:bg-gray-700"
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-700 p-4 space-y-3">
          <div className="flex flex-col items-center">
            <div className="text-sm text-gray-400 mb-2">{mobileNumber}</div>
            <div className="bg-gray-700 px-3 py-1 rounded-full text-xs">
              Admin
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
