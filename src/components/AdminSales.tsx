import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Customer, Product } from '../types';
import { 
  Plus, 
  Trash2, 
  Calculator, 
  AlertTriangle, 
  X, 
  Check, 
  ShieldAlert,
  ShoppingBag,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface CartItem {
  product_id: number;
  quantity_boxes: number;
  unit_price: number;
}

export default function AdminSales() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Loading & notification states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Cart / Creation State
  const [selectedCustomerId, setSelectedCustomerId] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Tile Calculator Modal states
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [calcProduct, setCalcProduct] = useState<Product | null>(null);
  const [calcArea, setCalcArea] = useState<string>('');
  const [calcResult, setCalcResult] = useState<{ exact: number; recommended: number; boxArea: number } | null>(null);
  const [calcCartIndex, setCalcCartIndex] = useState<number | null>(null);

  // Debt Warning Modal states
  const [showDebtWarning, setShowDebtWarning] = useState(false);
  const [debtWarningDetails, setDebtWarningDetails] = useState<string>('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const c = await apiService.getCustomers();
      const p = await apiService.getProducts();
      setCustomers(c);
      setProducts(p);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải danh mục khách hàng & sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  // CART FUNCTIONS
  const addToCart = () => {
    const availableProduct = products.find(p => !cart.some(item => item.product_id === p.id));
    if (!availableProduct) {
      setError('Tất cả chủng loại gạch đã được thêm vào giỏ hàng.');
      setTimeout(() => setError(null), 3000);
      return;
    }

    setCart([...cart, { 
      product_id: availableProduct.id, 
      quantity_boxes: 10, 
      unit_price: availableProduct.unit_price 
    }]);
  };

  const removeFromCart = (index: number) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

  const updateCartItem = (index: number, field: keyof CartItem, value: number) => {
    const updated = [...cart];
    updated[index] = { ...updated[index], [field]: value };
    
    // If we changed product, reset unit price to default product price
    if (field === 'product_id') {
      const p = products.find(prod => prod.id === value);
      if (p) {
        updated[index].unit_price = p.unit_price;
      }
    }
    setCart(updated);
  };

  // CALCULATIONS
  const getCartTotals = () => {
    let subtotal = 0;
    cart.forEach(item => {
      subtotal += item.quantity_boxes * item.unit_price;
    });
    const total = Math.max(0, subtotal - discountAmount);
    const debt = Math.max(0, total - paidAmount);
    return { subtotal, total, debt };
  };

  const { subtotal: cartSubtotal, total: cartTotal, debt: cartDebt } = getCartTotals();

  // OPEN TILE CALCULATOR
  const openTileCalculator = (cartIndex: number) => {
    const cartItem = cart[cartIndex];
    const product = products.find(p => p.id === cartItem.product_id);
    if (!product) return;

    setCalcProduct(product);
    setCalcCartIndex(cartIndex);
    setCalcArea('');
    setCalcResult(null);
    setShowCalcModal(true);
  };

  const runTileCalculation = async () => {
    if (!calcProduct || !calcArea || isNaN(parseFloat(calcArea))) return;
    const area = parseFloat(calcArea);
    
    try {
      const res = await apiService.calculateTileBoxes(calcProduct.id, area);
      
      const tileAreaM2 = (calcProduct.length_cm / 100) * (calcProduct.width_cm / 100);
      const boxAreaM2 = tileAreaM2 * calcProduct.pieces_per_box;

      setCalcResult({
        exact: res.boxes_exact,
        recommended: res.boxes_recommended,
        boxArea: boxAreaM2
      });
    } catch (err: any) {
      console.error(err);
    }
  };

  const applyCalcResult = () => {
    if (calcCartIndex === null || !calcResult) return;
    const updated = [...cart];
    updated[calcCartIndex].quantity_boxes = calcResult.recommended;
    setCart(updated);
    setShowCalcModal(false);
    setSuccessMsg(`Đã tính toán & áp dụng ${calcResult.recommended} hộp cho mặt hàng.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // SUBMIT ORDER
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCustomerId === 0) {
      setError('Vui lòng lựa chọn khách hàng mua.');
      return;
    }
    if (cart.length === 0) {
      setError('Đơn hàng rỗng. Vui lòng nhấp "Thêm mặt hàng gạch" để bắt đầu.');
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      customer_id: selectedCustomerId,
      discount_amount: discountAmount,
      paid_amount: paidAmount,
      items: cart
    };

    try {
      await apiService.createOrder(payload);
      setSuccessMsg(`Tạo đơn hàng & bốc kho thành công! Có thể sang Tab "Hóa Đơn & Sổ Nợ" để tra cứu mã.`);
      
      // Reset form
      setCart([]);
      setSelectedCustomerId(0);
      setDiscountAmount(0);
      setPaidAmount(0);
      
      // Reload lists
      loadInitialData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      if (err.message.includes('Vượt quá hạn mức') || err.message.includes('từ chối')) {
        setDebtWarningDetails(err.message);
        setShowDebtWarning(true);
      } else {
        setError(err.message || 'Lỗi bốc kho hoặc lưu trữ đơn hàng.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="admin-sales-root">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-amber-500" />
            Quầy Lập Đơn & Bán Hàng
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Hỗ trợ tính toán hộp gạch men theo m² sàn, kiểm tra hạn mức công nợ gối đầu của từng đại lý, chiết khấu và giữ kho tức thời.
          </p>
        </div>
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-semibold shadow-inner" id="sales-alert-success">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold shadow-inner" id="sales-alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* MAIN CHECKOUT SPLIT VIEW */}
      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CART & PRODUCTS LIST (2 Cols) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Chi tiết sản phẩm đơn hàng</h2>
            <button
              id="btn-sales-add-row"
              type="button"
              onClick={addToCart}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-600" />
              Thêm mặt hàng gạch
            </button>
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <Calculator className="w-12 h-12 text-slate-300 mx-auto mb-3 animate-pulse" />
              <p className="text-sm font-bold text-slate-700">Giỏ hàng bán đang trống</p>
              <p className="text-xs text-slate-400 mt-1 mb-4">Click nút Thêm mặt hàng gạch ở trên hoặc bên dưới để tính toán quy cách lót nền.</p>
              <button
                id="btn-sales-add-row-empty"
                type="button"
                onClick={addToCart}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Khai báo dòng sản phẩm gạch
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((cartItem, idx) => {
                const currentProduct = products.find(p => p.id === cartItem.product_id);
                return (
                  <div 
                    key={idx} 
                    className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center relative"
                  >
                    {/* Product Selector */}
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Loại gạch men / SKU</label>
                      <select
                        id={`sales-product-${idx}`}
                        value={cartItem.product_id}
                        onChange={(e) => updateCartItem(idx, 'product_id', parseInt(e.target.value))}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-amber-500 font-semibold"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.sku})
                          </option>
                        ))}
                      </select>
                      
                      {currentProduct && (
                        <div className="mt-1.5 flex justify-between text-[10px] text-gray-500">
                          <span className="font-mono">Quy cách: {currentProduct.length_cm}x{currentProduct.width_cm} cm | {currentProduct.pieces_per_box} v/hộp</span>
                          <span className={`font-bold ${currentProduct.quantity_available < 15 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            Tồn khả dụng: {currentProduct.quantity_available} hộp
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quantity & Calculator Button */}
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Số lượng (Hộp)
                      </label>
                      <div className="flex gap-2">
                        <input
                          id={`sales-qty-${idx}`}
                          type="number"
                          min="1"
                          value={cartItem.quantity_boxes}
                          onChange={(e) => updateCartItem(idx, 'quantity_boxes', parseInt(e.target.value) || 0)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-gray-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        
                        <button
                          id={`btn-calc-tile-${idx}`}
                          type="button"
                          onClick={() => openTileCalculator(idx)}
                          className="p-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 rounded-xl border border-amber-500/20 transition-all cursor-pointer shrink-0"
                          title="Bộ tính toán m² sàn"
                        >
                          <Calculator className="w-4 h-4 text-amber-600" />
                        </button>
                      </div>
                    </div>

                    {/* Unit Price */}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Đơn giá sỉ (đ)</label>
                      <input
                        id={`sales-price-${idx}`}
                        type="number"
                        step="1000"
                        value={cartItem.unit_price}
                        onChange={(e) => updateCartItem(idx, 'unit_price', parseInt(e.target.value) || 0)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-2 py-2.5 text-xs font-bold text-gray-900 focus:outline-none text-right"
                      />
                    </div>

                    {/* Delete Item row */}
                    <div className="sm:col-span-1 text-center">
                      <button
                        id={`btn-remove-sales-${idx}`}
                        type="button"
                        onClick={() => removeFromCart(idx)}
                        className="p-2 text-gray-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-all cursor-pointer"
                        title="Xóa sản phẩm này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* CHECKOUT SETTINGS & CLIENT CREDIT CHECK (1 Col) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100 uppercase tracking-wider">Thông tin xuất đơn</h2>
          
          {/* Customer selection */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Đại lý / Khách mua hàng</label>
            <select
              id="sales-customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(parseInt(e.target.value))}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs text-gray-800 font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="0">-- Nhấp chọn đại lý / khách hàng --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} (Hạn mức: {c.debt_limit.toLocaleString('vi-VN')}đ)
                </option>
              ))}
            </select>

            {/* Credit score visualization */}
            {selectedCustomerId > 0 && (() => {
              const customer = customers.find(c => c.id === selectedCustomerId);
              if (!customer) return null;
              const percent = Math.min(100, (customer.current_debt / customer.debt_limit) * 100);
              const isCritical = percent > 85;

              return (
                <div className="mt-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-[11px] space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nợ gối đầu hiện tại:</span>
                    <span className={`font-bold ${isCritical ? 'text-rose-600' : 'text-gray-800'}`}>
                      {customer.current_debt.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ngưỡng nợ trần (Max):</span>
                    <span className="font-bold text-gray-900">
                      {customer.debt_limit.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  <div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${isCritical ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1 text-right font-medium">
                      Đã gối đầu {percent.toFixed(0)}% hạn mức cho phép
                    </p>
                  </div>

                  {isCritical && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 font-semibold flex items-start gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="leading-tight text-[10px]">Cảnh báo nghiêm trọng: Khách sắp cạn hạn mức tín dụng công nợ!</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Billing configuration */}
          <div className="space-y-4 pt-4 border-t border-gray-100 text-xs">
            <div>
              <label className="block text-gray-600 font-bold uppercase tracking-wider mb-1.5">Chiết khấu giảm giá đơn hàng (đ)</label>
              <input
                id="sales-discount-input"
                type="number"
                step="10000"
                min="0"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(parseInt(e.target.value) || 0)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold text-gray-800 text-right focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-600 font-bold uppercase tracking-wider mb-1.5">Tiền mặt / chuyển khoản trả trước (đ)</label>
              <input
                id="sales-paid-input"
                type="number"
                step="10000"
                min="0"
                value={paidAmount}
                onChange={(e) => setPaidAmount(parseInt(e.target.value) || 0)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold text-emerald-700 text-right focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
              />
            </div>

            {/* Price block */}
            <div className="bg-slate-900 rounded-2xl p-4 text-[11px] text-slate-300 space-y-2.5 shadow-md">
              <div className="flex justify-between">
                <span>Tiền hàng nguyên giá:</span>
                <span className="font-bold text-white">{cartSubtotal.toLocaleString('vi-VN')}đ</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-rose-300">
                  <span>Khấu trừ chiết khấu:</span>
                  <span>-{discountAmount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-800 text-xs font-bold text-white">
                <span>Tổng giá trị thanh toán:</span>
                <span className="text-amber-400 font-extrabold text-sm">{cartTotal.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Đã thu trả trước:</span>
                <span className="text-emerald-400 font-bold">{paidAmount.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-dashed border-slate-800 text-xs">
                <span className="font-semibold text-rose-400">Chuyển công nợ gối đầu:</span>
                <span className="font-extrabold text-rose-400 text-xs">
                  {cartDebt.toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>
          </div>

          <button
            id="btn-sales-checkout"
            type="submit"
            disabled={loading || cart.length === 0}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer uppercase tracking-wider"
          >
            {loading ? 'Đang bốc kho & giữ chỗ...' : 'Duyệt đơn & Trích xuất kho'}
          </button>
        </div>
      </form>

      {/* CALCULATOR MODAL */}
      {showCalcModal && calcProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-gray-100 relative animate-in fade-in duration-200">
            <button
              id="btn-close-sales-calc"
              type="button"
              onClick={() => setShowCalcModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-950 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-gray-100 pb-3 mb-4">
              <div className="p-2.5 bg-amber-500/10 text-amber-800 rounded-xl">
                <Calculator className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm uppercase">Công cụ tính quy cách gạch</h3>
                <p className="text-[10px] text-amber-600 font-bold">{calcProduct.name}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-gray-600">
                <p>SKU sản phẩm: <span className="font-mono font-bold text-gray-800">{calcProduct.sku}</span></p>
                <p>Kích thước viên gạch: <span className="font-bold text-gray-800">{calcProduct.length_cm} x {calcProduct.width_cm} cm</span></p>
                <p>Quy cách đóng thùng: <span className="font-bold text-gray-800">{calcProduct.pieces_per_box} viên / hộp</span></p>
                <p>Diện tích phủ 1 thùng: <span className="font-bold text-gray-800">
                  {((calcProduct.length_cm / 100) * (calcProduct.width_cm / 100) * calcProduct.pieces_per_box).toFixed(3)} m²
                </span></p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                  Diện tích thi công dự kiến (m²)
                </label>
                <div className="flex gap-2">
                  <input
                    id="sales-calc-area-input"
                    type="number"
                    placeholder="Ví dụ: 25.4"
                    value={calcArea}
                    onChange={(e) => setCalcArea(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    id="btn-sales-calc-run"
                    type="button"
                    onClick={runTileCalculation}
                    className="px-4 py-3 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs rounded-xl transition-all shrink-0 cursor-pointer"
                  >
                    Tính Số Hộp
                  </button>
                </div>
              </div>

              {calcResult && (
                <div className="bg-emerald-50 text-emerald-950 rounded-2xl p-4 border border-emerald-100 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-emerald-800 font-semibold">Tồn kho lý thuyết:</span>
                    <span className="font-mono font-bold">{calcResult.exact.toFixed(2)} hộp</span>
                  </div>
                  <div className="flex justify-between text-amber-800">
                    <span className="font-semibold">Hao hụt thi công (mặc định 10%):</span>
                    <span className="font-mono font-bold">+{(calcResult.exact * 0.1).toFixed(2)} hộp</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-dashed border-emerald-200 text-xs">
                    <span className="font-extrabold text-emerald-900 text-sm">Đóng gói an toàn (làm tròn):</span>
                    <span className="font-mono font-extrabold text-emerald-800 text-lg">
                      {calcResult.recommended} Hộp
                    </span>
                  </div>

                  <button
                    id="btn-sales-calc-apply"
                    type="button"
                    onClick={applyCalcResult}
                    className="w-full mt-3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    Áp dụng vào đơn gạch
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STRICT LIMIT CREDIT WARNING MODAL */}
      {showDebtWarning && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 border border-rose-100 text-center relative animate-in zoom-in-95 duration-150">
            <button
              id="btn-close-sales-warning"
              type="button"
              onClick={() => setShowDebtWarning(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <ShieldAlert className="w-8 h-8 shrink-0" />
            </div>

            <h3 className="text-lg font-extrabold text-rose-900 uppercase tracking-tight">Hạn Mức Công Nợ Bị Từ Chối</h3>
            <p className="text-xs text-rose-700 font-bold bg-rose-50 border border-rose-100 rounded-2xl p-4 mt-3 leading-relaxed text-left">
              {debtWarningDetails}
            </p>

            <div className="mt-5 space-y-3.5 text-xs text-gray-500">
              <p>
                Để thông qua đơn hàng này, bạn có thể thực hiện một trong các cách sau:
              </p>
              <div className="text-left bg-slate-50 p-3 rounded-xl space-y-1.5 font-medium text-gray-600">
                <p>1. Yêu cầu đại lý **Thanh toán bớt nợ gối đầu cũ** (qua Tab Hóa Đơn & Sổ Nợ).</p>
                <p>2. Tăng số tiền **Trả trước** của đơn hàng hiện tại.</p>
                <p>3. Giảm bớt số lượng hộp gạch, hoặc chiết khấu giảm giá thêm.</p>
              </div>
              
              <button
                id="btn-sales-warning-ack"
                type="button"
                onClick={() => setShowDebtWarning(false)}
                className="w-full mt-2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Trở lại điều phối & Sửa đơn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
