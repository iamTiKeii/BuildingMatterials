import { useState, useEffect } from 'react';
import CustomerPortal from './components/CustomerPortal';
import AdminSales from './components/AdminSales';
import AdminOrders from './components/AdminOrders';
import AdminCategories from './components/AdminCategories';
import AdminInventory from './components/AdminInventory';
import AdminLogistics from './components/AdminLogistics';
import AdminStaff from './components/AdminStaff';
import ConfigPanel from './components/ConfigPanel';
import { initializeLocalStorageDB, isUsingRealBackend, getGASUrl } from './apiService';
import { 
  Building2, 
  User, 
  ShoppingBag, 
  Warehouse, 
  Truck, 
  Users, 
  Settings, 
  Globe, 
  Wifi, 
  WifiOff,
  Menu,
  X,
  Layers,
  Percent
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'portal' | 'sales' | 'orders' | 'categories' | 'inventory' | 'logistics' | 'staff' | 'config'>('portal');
  const [isLive, setIsLive] = useState(false);
  const [gasUrl, setGasUrl] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Populate database defaults if they are empty
    initializeLocalStorageDB();
    setIsLive(isUsingRealBackend());
    setGasUrl(getGASUrl());
  }, []);

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'portal':
        return <CustomerPortal />;
      case 'sales':
        return <AdminSales />;
      case 'orders':
        return <AdminOrders />;
      case 'categories':
        return <AdminCategories />;
      case 'inventory':
        return <AdminInventory />;
      case 'logistics':
        return <AdminLogistics />;
      case 'staff':
        return <AdminStaff />;
      case 'config':
        return <ConfigPanel />;
      default:
        return <CustomerPortal />;
    }
  };

  const navItems = [
    { id: 'portal', label: 'Cổng Khách Hàng', icon: Globe, desc: 'Tra cứu giao hàng & QR VietQR' },
    { id: 'sales', label: 'Bán Hàng', icon: Percent, desc: 'Lập đơn gạch, tính diện tích m² & công nợ' },
    { id: 'orders', label: 'Hóa Đơn', icon: ShoppingBag, desc: 'Danh sách hóa đơn, thu hồi sổ nợ & QR' },
    { id: 'categories', label: 'Danh Mục', icon: Layers, desc: 'Gạch men, loại hàng, xe/ghe & nhân sự' },
    { id: 'inventory', label: 'Kho Bãi', icon: Warehouse, desc: 'Quản lý tồn kho vật lý & điều chỉnh tồn' },
    { id: 'logistics', label: 'Điều Phối Xe & Ghe', icon: Truck, desc: 'Trạng thái xe/ghe, lệnh xuất bến' },
    { id: 'staff', label: 'Nhân Sự & Tiền Lương', icon: Users, desc: 'Hồ sơ, phép chuyên cần, tính lương' },
    { id: 'config', label: 'Cấu Hình Hệ Thống', icon: Settings, desc: 'Lập link Google Sheet & tài khoản QR' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans" id="app-viewport">
      
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col shrink-0 sticky top-0 h-screen" id="desktop-sidebar">
        {/* Brand */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-extrabold text-slate-900 shrink-0">
            BA
          </div>
          <div className="leading-tight">
            <span className="text-sm font-extrabold tracking-tight block text-white">BÌNH AN ERP</span>
            <span className="text-[9px] text-amber-500 font-bold uppercase tracking-wider block">Vật Liệu Xây Dựng</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-500 border-l-4 border-amber-500 rounded-l-none'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer info at the bottom of the sidebar */}
        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 space-y-1">
          <p className="font-semibold text-slate-400">Mã Dự Án: #7741fd0c</p>
          <p>© 2026 Bình An ERP. Tiêu chuẩn ISO 9001:2015</p>
        </div>
      </aside>

      {/* MOBILE HEADER (md:hidden) */}
      <header className="md:hidden bg-slate-900 text-white sticky top-0 z-40 shadow-md h-16 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-bold text-slate-900 shrink-0">
            BA
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-tight block">Bình An ERP</span>
            <span className="text-[8px] text-amber-400 font-medium block">Vật Liệu Xây Dựng</span>
          </div>
        </div>

        <button
          id="btn-toggle-mobile-menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-gray-400 hover:bg-slate-800 hover:text-white focus:outline-none cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* MOBILE NAV DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-slate-800 text-white border-b border-slate-700 overflow-hidden sticky top-16 z-35"
            id="mobile-nav-drawer"
          >
            <div className="px-2 pt-2 pb-4 space-y-1">
              {navItems.map(item => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    id={`mobile-nav-item-${item.id}`}
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-amber-500 text-slate-900 shadow-md font-bold' 
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <IconComponent className="w-5 h-5 shrink-0" />
                    <div>
                      <p>{item.label}</p>
                      <p className={`text-[9px] font-normal ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>{item.desc}</p>
                    </div>
                  </button>
                );
              })}
              
              <div className="pt-4 px-4 border-t border-slate-700">
                {isLive ? (
                  <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold">
                    <Wifi className="w-4 h-4 shrink-0" />
                    <span>LIVE GOOGLE SHEET</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                    <WifiOff className="w-4 h-4 shrink-0" />
                    <span>OFFLINE SANDBOX</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RIGHT WORK AREA: MAIN & CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* DESKTOP TOP BAR */}
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between shrink-0 sticky top-0 z-30 shadow-sm" id="desktop-top-bar">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-5 bg-amber-500 rounded-full inline-block shrink-0"></span>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight uppercase">
              {navItems.find(item => item.id === activeTab)?.label}
            </h2>
            <span className="text-xs text-slate-400 font-medium">
              | {navItems.find(item => item.id === activeTab)?.desc}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {isLive ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-full text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                <Wifi className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>KẾT NỐI LIVE GOOGLE SHEET</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>MÔ PHỎNG SANDBOX OFFLINE</span>
              </div>
            )}
          </div>
        </header>

        {/* SCROLLABLE MAIN CONTENT AREA */}
        <main className="flex-grow overflow-y-auto p-4 md:p-8 bg-slate-50" id="main-content-scroll">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.15 }}
              className="max-w-7xl mx-auto"
            >
              {renderActiveTabContent()}
            </motion.div>
          </AnimatePresence>

          {/* MOBILE ONLY FOOTER */}
          <footer className="md:hidden mt-12 bg-slate-900 text-slate-400 text-xs py-6 rounded-2xl p-6 border border-slate-800 text-center">
            <p className="font-bold text-slate-200">Hệ thống ERP Vật Liệu Xây Dựng Bình An</p>
            <p className="text-[10px] text-slate-500 mt-1">© 2026 Toàn quyền bảo lưu.</p>
            <p className="text-[10px] text-emerald-400 font-semibold uppercase mt-2">Tiêu chuẩn ISO 9001:2015</p>
          </footer>
        </main>
      </div>

    </div>
  );
}
