import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Product } from '../types';
import { 
  Package, 
  Plus, 
  AlertTriangle, 
  Edit, 
  Check, 
  ArrowUpRight, 
  Sliders,
  CheckCircle,
  HelpCircle,
  X
} from 'lucide-react';

export default function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New product form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [lengthCm, setLengthCm] = useState<number>(60);
  const [widthCm, setWidthCm] = useState<number>(60);
  const [piecesPerBox, setPiecesPerBox] = useState<number>(4);
  const [quantityPhysical, setQuantityPhysical] = useState<number>(100);
  const [unitPrice, setUnitPrice] = useState<number>(150000);
  const [minStockAlert, setMinStockAlert] = useState<number>(50);

  // Quick stock adjustment modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newPhysical, setNewPhysical] = useState<number>(0);
  const [newAvailable, setNewAvailable] = useState<number>(0);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const p = await apiService.getProducts();
      setProducts(p);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải danh mục sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) {
      setError('Vui lòng nhập đầy đủ SKU và tên sản phẩm.');
      return;
    }

    setLoading(true);
    try {
      await apiService.addProduct({
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        length_cm: lengthCm,
        width_cm: widthCm,
        pieces_per_box: piecesPerBox,
        quantity_physical: quantityPhysical,
        unit_price: unitPrice,
        min_stock_alert: minStockAlert
      });
      setSuccessMsg(`Đã thêm gạch ${name} thành công vào danh mục.`);
      setShowAddModal(false);
      
      // Reset form fields
      setSku('');
      setName('');
      setLengthCm(60);
      setWidthCm(60);
      setPiecesPerBox(4);
      setQuantityPhysical(100);
      setUnitPrice(150000);
      setMinStockAlert(50);
      
      loadProducts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi thêm mới sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  const openAdjustModal = (product: Product) => {
    setSelectedProduct(product);
    setNewPhysical(product.quantity_physical);
    setNewAvailable(product.quantity_available);
    setShowAdjustModal(true);
  };

  const handleStockAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setLoading(true);
    try {
      await apiService.updateProductStock(selectedProduct.id, newPhysical, newAvailable);
      setSuccessMsg(`Cập nhật số lượng kho sản phẩm ${selectedProduct.name} thành công!`);
      setShowAdjustModal(false);
      loadProducts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi cập nhật số lượng tồn kho.');
    } finally {
      setLoading(false);
    }
  };

  // Helper calculation
  const getLowStockCount = () => {
    return products.filter(p => p.quantity_available < p.min_stock_alert).length;
  };

  return (
    <div className="space-y-6" id="admin-inventory-root">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản Lý Tồn Kho & Quy Cách</h1>
          <p className="text-xs text-gray-500 mt-1">
            Danh mục kích thước gạch men (Length x Width), số viên/hộp, cảnh báo hàng sắp hết và hiệu chỉnh trực tiếp số lượng kho thực tế.
          </p>
        </div>

        <button
          id="btn-open-add-product"
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Khai báo gạch mới
        </button>
      </div>

      {/* OVERVIEW STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Tổng số dòng gạch</p>
            <p className="text-xl font-extrabold text-gray-900 mt-0.5">{products.length} chủng loại</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Cảnh báo thiếu hàng</p>
            <p className="text-xl font-extrabold text-rose-600 mt-0.5">{getLowStockCount()} loại cần nhập thêm</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Tổng sản lượng khả dụng</p>
            <p className="text-xl font-extrabold text-blue-700 mt-0.5">
              {products.reduce((acc, curr) => acc + curr.quantity_available, 0).toLocaleString('vi-VN')} hộp
            </p>
          </div>
        </div>
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-center gap-2 text-sm" id="alert-success">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-center gap-2 text-sm" id="alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* MAIN CATALOG TABLE */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold uppercase tracking-wider border-b border-gray-100">
              <tr>
                <th className="p-4">SKU / Mã vạch</th>
                <th className="p-4">Tên Sản Phẩm</th>
                <th className="p-4 text-center">Quy Cách (cm)</th>
                <th className="p-4 text-center">Viên/Hộp</th>
                <th className="p-4 text-right">Giá bán đề xuất</th>
                <th className="p-4 text-right">Kho Thực Tế</th>
                <th className="p-4 text-right">Số Khả Dụng</th>
                <th className="p-4 text-center">Ngưỡng An Toàn</th>
                <th className="p-4 text-center">Trạng Thái</th>
                <th className="p-4 text-center">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-gray-400">
                    Đang tải danh mục tồn kho...
                  </td>
                </tr>
              ) : (
                products.map(product => {
                  const isLowStock = product.quantity_available < product.min_stock_alert;
                  return (
                    <tr 
                      key={product.id} 
                      className={`hover:bg-gray-50/50 transition-all ${
                        isLowStock ? 'bg-rose-50/10' : ''
                      }`}
                    >
                      <td className="p-4 font-mono font-bold text-gray-900">{product.sku}</td>
                      <td className="p-4">
                        <span className="font-semibold text-gray-900 block">{product.name}</span>
                        <span className="text-[9px] text-gray-400">ID: #{product.id}</span>
                      </td>
                      <td className="p-4 text-center font-semibold text-gray-700">
                        {product.length_cm} x {product.width_cm}
                      </td>
                      <td className="p-4 text-center font-bold text-gray-800">{product.pieces_per_box} v/hộp</td>
                      <td className="p-4 text-right font-semibold text-gray-900">{product.unit_price.toLocaleString('vi-VN')}đ</td>
                      <td className="p-4 text-right font-mono font-bold text-gray-700">
                        {product.quantity_physical} hộp
                      </td>
                      <td className={`p-4 text-right font-mono font-extrabold ${isLowStock ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {product.quantity_available} hộp
                      </td>
                      <td className="p-4 text-center font-semibold text-gray-500 font-mono">
                        {product.min_stock_alert} hộp
                      </td>
                      <td className="p-4 text-center">
                        {isLowStock ? (
                          <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 rounded-full border border-rose-100 inline-flex items-center gap-0.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                            Sắp Hết Hàng
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 inline-flex items-center gap-0.5">
                            <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                            Bình Thường
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          id={`btn-adjust-stock-${product.id}`}
                          onClick={() => openAdjustModal(product)}
                          className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 hover:text-gray-900 font-semibold text-[10px] rounded-lg transition-all cursor-pointer flex items-center gap-1 mx-auto"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          Sửa Tồn
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD NEW PRODUCT */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-6 border border-gray-100 relative">
            <button
              id="btn-close-add-modal"
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Khai báo quy cách gạch mới</h3>
                  <p className="text-[10px] text-gray-500">Khai báo mã hàng hóa, quy cách đóng hộp và số lượng nhập kho ban đầu</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Mã SKU / Model</label>
                  <input
                    id="add-product-sku"
                    type="text"
                    placeholder="Ví dụ: TL-6060-BG"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 uppercase font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Tên sản phẩm gạch</label>
                  <input
                    id="add-product-name"
                    type="text"
                    placeholder="Ví dụ: Gạch ceramic Prime Đại Lộc"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Chiều Dài (cm)</label>
                  <input
                    id="add-product-length"
                    type="number"
                    value={lengthCm}
                    onChange={(e) => setLengthCm(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Chiều Rộng (cm)</label>
                  <input
                    id="add-product-width"
                    type="number"
                    value={widthCm}
                    onChange={(e) => setWidthCm(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Số viên mỗi hộp</label>
                  <input
                    id="add-product-pieces"
                    type="number"
                    value={piecesPerBox}
                    onChange={(e) => setPiecesPerBox(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Giá bán sỉ (đ/hộp)</label>
                  <input
                    id="add-product-price"
                    type="number"
                    step="1000"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold focus:outline-none text-emerald-700"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Số lượng nhập ban đầu</label>
                  <input
                    id="add-product-qty"
                    type="number"
                    value={quantityPhysical}
                    onChange={(e) => setQuantityPhysical(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Cảnh báo tồn tối thiểu</label>
                  <input
                    id="add-product-min"
                    type="number"
                    value={minStockAlert}
                    onChange={(e) => setMinStockAlert(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                id="btn-add-product-submit"
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                {loading ? 'Đang gửi...' : 'Xác Nhận Đăng Ký Chủng Loại'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MANUAL STOCK ADJUSTMENT */}
      {showAdjustModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-gray-100 relative">
            <button
              id="btn-close-adjust-modal"
              type="button"
              onClick={() => setShowAdjustModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleStockAdjustSubmit} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Hiệu chỉnh số lượng tồn kho</h3>
                  <p className="text-[10px] text-gray-500">{selectedProduct.name}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1 text-gray-600">
                <p>Mã hàng: <span className="font-mono font-bold text-gray-800">{selectedProduct.sku}</span></p>
                <p>Tồn thực tế hiện tại: <span className="font-bold text-gray-800">{selectedProduct.quantity_physical} hộp</span></p>
                <p>Hàng khả dụng hiện tại: <span className="font-bold text-emerald-700">{selectedProduct.quantity_available} hộp</span></p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                    Số lượng thực tế mới (Hộp trong kho)
                  </label>
                  <input
                    id="adjust-input-physical"
                    type="number"
                    value={newPhysical}
                    onChange={(e) => setNewPhysical(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold focus:outline-none"
                    required
                  />
                  <p className="text-[9px] text-gray-400 mt-1">Lượng gạch thực có nằm xếp chồng tại vị trí kho.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                    Số lượng khả dụng mới (Hộp bán được)
                  </label>
                  <input
                    id="adjust-input-available"
                    type="number"
                    value={newAvailable}
                    onChange={(e) => setNewAvailable(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold text-emerald-700 focus:outline-none"
                    required
                  />
                  <p className="text-[9px] text-gray-400 mt-1">Lượng gạch chưa bị khóa cho bất kỳ xe vận chuyển nào.</p>
                </div>
              </div>

              <button
                id="btn-adjust-submit"
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                {loading ? 'Đang cập nhật...' : 'Xác Nhận Hiệu Chỉnh Tồn Kho'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
