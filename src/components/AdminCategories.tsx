import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Product, TransportAsset, Staff, Customer, Supplier } from '../types';
import { 
  Plus, 
  Search, 
  Package, 
  FolderOpen, 
  Truck, 
  Users, 
  Briefcase, 
  Store,
  UserCheck,
  MapPin,
  FileText,
  DollarSign,
  Layers,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react';

export default function AdminCategories() {
  // State lists
  const [products, setProducts] = useState<Product[]>([]);
  const [assets, setAssets] = useState<TransportAsset[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Loading & Notifications
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Active sub-tab inside Catalogs
  const [subTab, setSubTab] = useState<'products' | 'types' | 'vehicles' | 'staff' | 'customers' | 'suppliers'>('products');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals / Add Forms triggers & states
  const [showAddModal, setShowAddModal] = useState(false);

  // Form Fields - Products
  const [sku, setSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [lengthCm, setLengthCm] = useState<number>(60);
  const [widthCm, setWidthCm] = useState<number>(60);
  const [piecesPerBox, setPiecesPerBox] = useState<number>(4);
  const [qtyPhysical, setQtyPhysical] = useState<number>(100);
  const [unitPrice, setUnitPrice] = useState<number>(150000);
  const [minStock, setMinStock] = useState<number>(30);

  // Form Fields - Vehicles
  const [assetName, setAssetName] = useState('');
  const [assetPlate, setAssetPlate] = useState('');
  const [assetType, setAssetType] = useState<'TRUCK' | 'BOAT'>('TRUCK');

  // Form Fields - Staff
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<Staff['role']>('DRIVER');
  const [staffSalary, setStaffSalary] = useState<number>(8000000);

  // Form Fields - Customers
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custDebtLimit, setCustDebtLimit] = useState<number>(50000000);

  // Form Fields - Suppliers
  const [supName, setSupName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supAddress, setSupAddress] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [p, a, s, c, sup] = await Promise.all([
        apiService.getProducts(),
        apiService.getTransportAssets(),
        apiService.getStaff(),
        apiService.getCustomers(),
        apiService.getSuppliers()
      ]);
      setProducts(p);
      setAssets(a);
      setStaff(s);
      setCustomers(c);
      setSuppliers(sup);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải danh mục từ hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (subTab === 'products') {
        if (!sku.trim() || !prodName.trim()) throw new Error('Vui lòng điền đủ SKU và Tên gạch.');
        await apiService.addProduct({
          sku: sku.trim().toUpperCase(),
          name: prodName.trim(),
          length_cm: lengthCm,
          width_cm: widthCm,
          pieces_per_box: piecesPerBox,
          quantity_physical: qtyPhysical,
          unit_price: unitPrice,
          min_stock_alert: minStock
        });
        setSuccessMsg(`Đã thêm gạch ${prodName} thành công!`);
        // Reset
        setSku(''); setProdName(''); setLengthCm(60); setWidthCm(60); setPiecesPerBox(4); setQtyPhysical(100); setUnitPrice(150000); setMinStock(30);
      } else if (subTab === 'vehicles') {
        if (!assetName.trim() || !assetPlate.trim()) throw new Error('Vui lòng điền đủ Tên và Biển số sà lan/xe tải.');
        await apiService.addTransportAsset({
          name: assetName.trim(),
          plate: assetPlate.trim().toUpperCase(),
          type: assetType
        });
        setSuccessMsg(`Đã đăng ký phương tiện ${assetName} thành công!`);
        setAssetName(''); setAssetPlate(''); setAssetType('TRUCK');
      } else if (subTab === 'staff') {
        if (!staffName.trim() || !staffPhone.trim()) throw new Error('Vui lòng điền đủ Họ tên và Số điện thoại nhân viên.');
        await apiService.addStaff({
          fullname: staffName.trim(),
          phone: staffPhone.trim(),
          role: staffRole,
          base_salary: staffSalary
        });
        setSuccessMsg(`Đăng ký nhân sự ${staffName} vào phòng ban thành công!`);
        setStaffName(''); setStaffPhone(''); setStaffRole('DRIVER'); setStaffSalary(8000000);
      } else if (subTab === 'customers') {
        if (!custName.trim() || !custPhone.trim()) throw new Error('Vui lòng điền đủ Tên đại lý và Số điện thoại.');
        await apiService.addCustomer({
          name: custName.trim(),
          phone: custPhone.trim(),
          address: custAddress.trim() || 'Kênh Chợ Lách, Bến Tre',
          debt_limit: custDebtLimit
        });
        setSuccessMsg(`Đã khai báo đại lý ${custName} với hạn mức ${custDebtLimit.toLocaleString('vi-VN')}đ!`);
        setCustName(''); setCustPhone(''); setCustAddress(''); setCustDebtLimit(50000000);
      } else if (subTab === 'suppliers') {
        if (!supName.trim() || !supPhone.trim()) throw new Error('Vui lòng điền đủ Tên nhà máy và Số điện thoại.');
        await apiService.addSupplier({
          name: supName.trim(),
          phone: supPhone.trim(),
          address: supAddress.trim() || 'Nhà máy gạch Prime Bình Dương'
        });
        setSuccessMsg(`Đăng ký nhà cung ứng ${supName} thành công!`);
        setSupName(''); setSupPhone(''); setSupAddress('');
      }

      await loadAllData();
      setShowAddModal(false);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.message || 'Lỗi thêm mới danh mục.');
    } finally {
      setLoading(false);
    }
  };

  // Helper filters
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAssets = assets.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.plate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStaff = staff.filter(s => 
    s.fullname.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.phone.includes(searchTerm)
  );

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.phone.includes(searchTerm)
  );

  // Group tiles by sizes to simulate "DM Loại hàng"
  const getProductCategories = () => {
    const categoriesMap: Record<string, Product[]> = {};
    products.forEach(p => {
      const sizeKey = `${p.length_cm}x${p.width_cm} cm`;
      if (!categoriesMap[sizeKey]) {
        categoriesMap[sizeKey] = [];
      }
      categoriesMap[sizeKey].push(p);
    });
    return categoriesMap;
  };

  const productCategories = getProductCategories();

  const getStaffRoleBadge = (roleName: Staff['role']) => {
    switch (roleName) {
      case 'ADMIN': return <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[9px] font-bold">Ban Giám Đốc</span>;
      case 'ACCOUNTS': return <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded text-[9px] font-bold">Kế Toán</span>;
      case 'WAREHOUSE': return <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[9px] font-bold">Thủ Kho</span>;
      case 'DRIVER': return <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[9px] font-bold">Tài xế / Sà lan</span>;
      case 'SALES': return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-bold">Bán Hàng</span>;
    }
  };

  return (
    <div className="space-y-6" id="admin-categories-root">
      
      {/* HEADER BAR */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-amber-500" />
            Hệ Thống Quản Lý Danh Mục
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Quản trị viên khai báo thông số gạch men, phân loại kích cỡ loại hàng, đăng ký đội xe/ghe sông, quản lý hồ sơ nhân viên và sổ địa chỉ đại lý.
          </p>
        </div>

        {subTab !== 'types' && (
          <button
            id="btn-open-add-category"
            onClick={() => setShowAddModal(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            {subTab === 'products' && 'Khai báo Gạch mới'}
            {subTab === 'vehicles' && 'Đăng ký Xe/Ghe mới'}
            {subTab === 'staff' && 'Thêm mới Nhân viên'}
            {subTab === 'customers' && 'Khai báo Đại lý mới'}
            {subTab === 'suppliers' && 'Thêm Nhà cung ứng'}
          </button>
        )}
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-semibold" id="categories-alert-success">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold" id="categories-alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {/* SUB-TABS ROW */}
      <div className="flex bg-slate-100 p-1 rounded-2xl w-full overflow-x-auto gap-1">
        {[
          { id: 'products', label: 'DM Hàng hoá', icon: Package },
          { id: 'types', label: 'DM Loại hàng (Quy Cách)', icon: FolderOpen },
          { id: 'vehicles', label: 'DM Xe / Ghe', icon: Truck },
          { id: 'staff', label: 'DM Nhân viên', icon: Users },
          { id: 'customers', label: 'DM Khách hàng', icon: UserCheck },
          { id: 'suppliers', label: 'DM Nhà cung cấp', icon: Store }
        ].map((item) => {
          const IconComp = item.icon;
          const isActive = subTab === item.id;
          return (
            <button
              id={`sub-category-tab-${item.id}`}
              key={item.id}
              onClick={() => { setSubTab(item.id as any); setSearchTerm(''); }}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-slate-50'
              }`}
            >
              <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-500' : 'text-gray-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* SEARCH FIELD */}
      {subTab !== 'types' && (
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="categories-search-field"
            type="text"
            placeholder={`Tìm kiếm trong ${subTab === 'products' ? 'DM gạch men...' : subTab === 'vehicles' ? 'biển số xe/ghe...' : subTab === 'staff' ? 'họ tên nhân sự...' : subTab === 'customers' ? 'đại lý...' : 'nhà cung cấp...'}`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-sm"
          />
        </div>
      )}

      {/* TAB CONTAINER VIEWPORT */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        
        {/* 1. DM HÀNG HÓA */}
        {subTab === 'products' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="p-4">SKU / Mã</th>
                  <th className="p-4">Tên Sản Phẩm Gạch</th>
                  <th className="p-4 text-center">Kích Thước (cm)</th>
                  <th className="p-4 text-center">Mảnh / Thùng</th>
                  <th className="p-4 text-right">Đơn giá bán sỉ</th>
                  <th className="p-4 text-right">Tồn khả dụng</th>
                  <th className="p-4 text-center">Ngưỡng An Toàn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {filteredProducts.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-gray-400">Không có chủng loại gạch nào trùng khớp.</td></tr>
                ) : (
                  filteredProducts.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-gray-900">{p.sku}</td>
                      <td className="p-4">
                        <span className="font-semibold text-gray-800 block">{p.name}</span>
                        <span className="text-[10px] text-gray-400">ID hàng hóa: #{p.id}</span>
                      </td>
                      <td className="p-4 text-center font-bold text-gray-700">{p.length_cm} x {p.width_cm}</td>
                      <td className="p-4 text-center font-semibold text-gray-600">{p.pieces_per_box} viên/hộp</td>
                      <td className="p-4 text-right font-extrabold text-gray-900">{p.unit_price.toLocaleString('vi-VN')}đ</td>
                      <td className={`p-4 text-right font-mono font-extrabold ${p.quantity_available < p.min_stock_alert ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {p.quantity_available} hộp
                      </td>
                      <td className="p-4 text-center font-mono font-semibold text-gray-400">{p.min_stock_alert} hộp</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. DM LOẠI HÀNG (QUY CÁCH PHÂN LOẠI) */}
        {subTab === 'types' && (
          <div className="p-6 space-y-6">
            <div className="pb-3 border-b border-gray-150">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 uppercase tracking-wide">
                <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                Phân nhóm quy cách gạch lót nền
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Phân loại gạch men theo quy cách chiều dài x rộng để sắp xếp sơ đồ lưu trữ trong kho bãi sông.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(productCategories).map(([sizeKey, list]) => (
                <div key={sizeKey} className="bg-slate-50 border border-gray-150 rounded-2xl p-4 space-y-3 shadow-inner">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                    <span className="font-extrabold text-slate-800 text-xs">KÍCH THƯỚC: {sizeKey}</span>
                    <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 font-bold rounded-full text-[10px] border border-amber-100">
                      {list.length} sản phẩm
                    </span>
                  </div>

                  <div className="space-y-2">
                    {list.map(p => (
                      <div key={p.id} className="flex justify-between text-[11px] bg-white p-2.5 rounded-xl border border-gray-100">
                        <div>
                          <p className="font-bold text-gray-800">{p.name}</p>
                          <p className="font-mono text-[9px] text-gray-400">SKU: {p.sku}</p>
                        </div>
                        <div className="text-right font-mono text-[10px]">
                          <p className="font-bold text-emerald-700">{p.quantity_available} hộp khả dụng</p>
                          <p className="text-gray-400">{p.pieces_per_box} v/hộp</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. DM XE / GHE */}
        {subTab === 'vehicles' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="p-4">ID Phương tiện</th>
                  <th className="p-4">Tên Gọi Xe/Sà lan</th>
                  <th className="p-4">Biển Số / Số Hiệu</th>
                  <th className="p-4">Phân Loại Vận Tải</th>
                  <th className="p-4 text-center">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {filteredAssets.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-400">Không tìm thấy phương tiện nào rảnh rỗi.</td></tr>
                ) : (
                  filteredAssets.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-slate-500">#VEH-{a.id}</td>
                      <td className="p-4 font-bold text-gray-900">{a.name}</td>
                      <td className="p-4 font-mono font-extrabold text-amber-700">{a.plate}</td>
                      <td className="p-4 font-semibold">
                        {a.type === 'BOAT' ? 'Sà lan sông ngòi (BOAT)' : 'Xe tải đường bộ (TRUCK)'}
                      </td>
                      <td className="p-4 text-center">
                        {a.status === 'AVAILABLE' && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[10px] font-bold">Sẵn sàng</span>}
                        {a.status === 'ON_TRIP' && <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[10px] font-bold">Đang đi chuyến</span>}
                        {a.status === 'MAINTENANCE' && <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[10px] font-bold">Bảo trì</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. DM NHÂN VIÊN */}
        {subTab === 'staff' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="p-4">ID Nhân Viên</th>
                  <th className="p-4">Họ và Tên</th>
                  <th className="p-4">Số Điện Thoại</th>
                  <th className="p-4">Vị trí / Phân Ban</th>
                  <th className="p-4 text-right">Lương Thỏa Thuận (Tháng)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-gray-700">
                {filteredStaff.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-400">Không tìm thấy hồ sơ nhân sự.</td></tr>
                ) : (
                  filteredStaff.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-gray-500">#EMP-{s.id}</td>
                      <td className="p-4 font-bold text-gray-900">{s.fullname}</td>
                      <td className="p-4 font-mono font-semibold text-gray-600">{s.phone}</td>
                      <td className="p-4">{getStaffRoleBadge(s.role)}</td>
                      <td className="p-4 text-right font-extrabold text-slate-900">{s.base_salary.toLocaleString('vi-VN')}đ</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. DM KHÁCH HÀNG */}
        {subTab === 'customers' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="p-4">ID Đại Lý</th>
                  <th className="p-4">Tên Đại Lý / Nhà phân phối</th>
                  <th className="p-4">Số Điện Thoại</th>
                  <th className="p-4">Địa Chỉ Trụ Sở</th>
                  <th className="p-4 text-right">Hạn mức nợ gối đầu</th>
                  <th className="p-4 text-right">Nợ tích lũy hiện tại</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-gray-700">
                {filteredCustomers.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-400">Không tìm thấy địa chỉ đại lý nào.</td></tr>
                ) : (
                  filteredCustomers.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-slate-500">#CUST-{c.id}</td>
                      <td className="p-4 font-bold text-gray-900">{c.name}</td>
                      <td className="p-4 font-mono font-semibold">{c.phone}</td>
                      <td className="p-4 max-w-xs truncate">{c.address}</td>
                      <td className="p-4 text-right font-extrabold text-gray-900">{c.debt_limit.toLocaleString('vi-VN')}đ</td>
                      <td className={`p-4 text-right font-extrabold font-mono ${c.current_debt > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {c.current_debt.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. DM NHÀ CUNG CẤP */}
        {subTab === 'suppliers' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="p-4">ID Nhà Máy</th>
                  <th className="p-4">Tên Nhà Cung Ứng / Nhà Máy Gạch</th>
                  <th className="p-4">SĐT Liên Hệ</th>
                  <th className="p-4">Đại Chỉ Nhà Máy</th>
                  <th className="p-4 text-right">Công nợ phải trả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 text-gray-700">
                {filteredSuppliers.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-400">Chưa khai báo nhà cung ứng gạch men đầu vào.</td></tr>
                ) : (
                  filteredSuppliers.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-slate-500">#SUP-{s.id}</td>
                      <td className="p-4 font-bold text-gray-900">{s.name}</td>
                      <td className="p-4 font-mono font-semibold">{s.phone}</td>
                      <td className="p-4 max-w-xs truncate">{s.address}</td>
                      <td className="p-4 text-right font-extrabold font-mono text-rose-600">
                        {s.current_debt.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* ADD ENTRY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-6 border border-gray-100 relative animate-in fade-in duration-200">
            <button
              id="btn-close-category-modal"
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="p-2.5 bg-amber-500/10 text-amber-800 rounded-xl">
                  <Plus className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm uppercase">
                    Khai báo danh mục mới
                  </h3>
                  <p className="text-[10px] text-gray-500">
                    {subTab === 'products' && 'Khai báo thông số kỹ thuật, quy cách đóng gạch & giá sỉ đề xuất'}
                    {subTab === 'vehicles' && 'Đăng ký biển số xe chở gạch đường bộ hoặc ghe/sà lan đường sông'}
                    {subTab === 'staff' && 'Lưu hồ sơ lương, số điện thoại & phân quyền cho nhân viên'}
                    {subTab === 'customers' && 'Thiết lập hạn mức công nợ cho phép đối với đại lý mua hàng'}
                    {subTab === 'suppliers' && 'Khai báo thông tin liên hệ nhà máy gạch men nhập sỉ đầu vào'}
                  </p>
                </div>
              </div>

              {/* Dynamic Inputs depending on subTab */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                
                {/* Product inputs */}
                {subTab === 'products' && (
                  <>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Mã SKU / Model</label>
                      <input
                        id="prod-sku" type="text" placeholder="TL-6060-BG" value={sku} onChange={(e) => setSku(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 uppercase font-mono font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Tên dòng gạch</label>
                      <input
                        id="prod-name" type="text" placeholder="Gạch men Prime Đại Lộc" value={prodName} onChange={(e) => setProdName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Chiều Dài (cm)</label>
                      <input
                        id="prod-length" type="number" value={lengthCm} onChange={(e) => setLengthCm(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Chiều Rộng (cm)</label>
                      <input
                        id="prod-width" type="number" value={widthCm} onChange={(e) => setWidthCm(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Số viên mỗi hộp</label>
                      <input
                        id="prod-pieces" type="number" value={piecesPerBox} onChange={(e) => setPiecesPerBox(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Giá bán sỉ (đ/hộp)</label>
                      <input
                        id="prod-price" type="number" value={unitPrice} onChange={(e) => setUnitPrice(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold text-amber-700" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Số tồn ban đầu (Hộp)</label>
                      <input
                        id="prod-qty" type="number" value={qtyPhysical} onChange={(e) => setQtyPhysical(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Cảnh báo sắp hết (Hộp)</label>
                      <input
                        id="prod-min" type="number" value={minStock} onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                  </>
                )}

                {/* Vehicle inputs */}
                {subTab === 'vehicles' && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Tên xe / phương tiện</label>
                      <input
                        id="veh-name" type="text" placeholder="Ví dụ: Ghe sà lan sông 40 tấn" value={assetName} onChange={(e) => setAssetName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Biển kiểm soát / Số hiệu</label>
                      <input
                        id="veh-plate" type="text" placeholder="Ví dụ: 65H-11234" value={assetPlate} onChange={(e) => setAssetPlate(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 uppercase font-mono font-bold text-amber-700" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Loại hình vận tải</label>
                      <select
                        id="veh-type" value={assetType} onChange={(e) => setAssetType(e.target.value as any)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold"
                      >
                        <option value="TRUCK">Xe tải bộ (TRUCK)</option>
                        <option value="BOAT">Ghe/Sà lan sông (BOAT)</option>
                      </select>
                    </div>
                  </>
                )}

                {/* Staff inputs */}
                {subTab === 'staff' && (
                  <>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Họ và tên nhân viên</label>
                      <input
                        id="emp-name" type="text" placeholder="Ví dụ: Nguyễn Văn Hải" value={staffName} onChange={(e) => setStaffName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Số điện thoại</label>
                      <input
                        id="emp-phone" type="tel" placeholder="0911000222" value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Bộ phận / Vị trí</label>
                      <select
                        id="emp-role" value={staffRole} onChange={(e) => setStaffRole(e.target.value as any)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold"
                      >
                        <option value="DRIVER">Tài xế / Lái ghe</option>
                        <option value="ACCOUNTS">Kế Toán Công Nợ</option>
                        <option value="WAREHOUSE">Thủ Kho Bốc Xếp</option>
                        <option value="SALES">Nhân viên Bán Hàng</option>
                        <option value="ADMIN">Ban Giám Đốc</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Mức lương thỏa thuận (đ/tháng)</label>
                      <input
                        id="emp-salary" type="number" step="500000" value={staffSalary} onChange={(e) => setStaffSalary(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold text-emerald-700" required
                      />
                    </div>
                  </>
                )}

                {/* Customer inputs */}
                {subTab === 'customers' && (
                  <>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Tên Đại Lý / Cửa hàng</label>
                      <input
                        id="cust-name" type="text" placeholder="Đại Lý Vật Liệu Xây Dựng Minh Phát" value={custName} onChange={(e) => setCustName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">SĐT liên hệ đại lý</label>
                      <input
                        id="cust-phone" type="tel" placeholder="0945888999" value={custPhone} onChange={(e) => setCustPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono font-bold" required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Địa chỉ trụ sở / Công trình giao gạch</label>
                      <input
                        id="cust-addr" type="text" placeholder="Ấp 4, Chợ Lách, Bến Tre" value={custAddress} onChange={(e) => setCustAddress(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5" required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Hạn mức nợ gối đầu tối đa (đ)</label>
                      <input
                        id="cust-debt" type="number" step="10000000" value={custDebtLimit} onChange={(e) => setCustDebtLimit(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 text-rose-600 font-bold" required
                      />
                    </div>
                  </>
                )}

                {/* Supplier inputs */}
                {subTab === 'suppliers' && (
                  <>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Tên Nhà Máy Cung Cấp</label>
                      <input
                        id="sup-name" type="text" placeholder="Nhà máy gạch Prime Đồng Nai" value={supName} onChange={(e) => setSupName(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold" required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Số điện thoại bán sỉ nhà máy</label>
                      <input
                        id="sup-phone" type="tel" placeholder="02513444555" value={supPhone} onChange={(e) => setSupPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono" required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-gray-600 font-bold mb-1 uppercase tracking-wider">Địa chỉ nhà máy / Kho sỉ</label>
                      <input
                        id="sup-addr" type="text" placeholder="KCN Nhơn Trạch, Đồng Nai" value={supAddress} onChange={(e) => setSupAddress(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5" required
                      />
                    </div>
                  </>
                )}

              </div>

              <button
                id="btn-category-modal-submit"
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3.5 bg-slate-900 hover:bg-slate-850 text-white font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                {loading ? 'Đang cập nhật danh bạ...' : 'Xác Nhận Đăng Ký Chuyên Mục'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
