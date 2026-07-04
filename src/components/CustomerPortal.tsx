import React, { useState } from 'react';
import { apiService } from '../apiService';
import { TrackingData, VietQRData } from '../types';
import { 
  Search, 
  Truck, 
  Clock, 
  User, 
  Phone, 
  MapPin, 
  CreditCard, 
  Copy, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ClipboardCheck,
  Calendar,
  Anchor,
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  Coins,
  ArrowLeft,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CustomerPortal() {
  const [phone, setPhone] = useState('');
  const [orderCode, setOrderCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState<TrackingData | null>(null);
  const [qrData, setQrData] = useState<VietQRData | null>(null);
  
  // Copy feedback states
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedDesc, setCopiedDesc] = useState(false);

  // E-invoice simulated states
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [invoiceMessage, setInvoiceMessage] = useState<string | null>(null);

  // Static fallback toggle
  const [showStaticFallback, setShowStaticFallback] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !orderCode.trim()) {
      setError('Vui lòng nhập đầy đủ Số điện thoại mua hàng và Mã hóa đơn.');
      return;
    }

    setLoading(true);
    setError(null);
    setTracking(null);
    setQrData(null);
    setInvoiceUrl(null);
    setInvoiceMessage(null);

    try {
      const data = await apiService.trackOrder(phone, orderCode);
      setTracking(data);
      
      // If the order has unpaid amount, fetch or generate VietQR
      if (data.order.debt_amount > 0) {
        try {
          const qr = await apiService.getVietQR(data.order.id);
          setQrData(qr);
        } catch (qrErr) {
          console.error('Failed to load VietQR', qrErr);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Không tìm thấy thông tin đơn hàng phù hợp.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'acc' | 'amount' | 'desc') => {
    navigator.clipboard.writeText(text);
    if (type === 'acc') {
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } else if (type === 'amount') {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    } else if (type === 'desc') {
      setCopiedDesc(true);
      setTimeout(() => setCopiedDesc(false), 2000);
    }
  };

  const handleEInvoiceDownload = async () => {
    if (!tracking) return;
    setInvoiceLoading(true);
    setInvoiceMessage(null);

    try {
      // Simulate checking or issuing the e-invoice
      const res = await apiService.issueEInvoice(tracking.order.id, 'MISA');
      if (res && res.invoice_url) {
        setInvoiceUrl(res.invoice_url);
        window.open(res.invoice_url, '_blank');
      } else {
        setInvoiceMessage('Hóa đơn đang được xử lý trên hệ thống');
      }
    } catch (err) {
      console.error('E-Invoice simulation failed, showing fallback message', err);
      setInvoiceMessage('Hóa đơn đang được xử lý trên hệ thống');
    } finally {
      setInvoiceLoading(false);
    }
  };

  const statusStages = [
    { key: 'CREATED', label: 'Đã khởi tạo', desc: 'Đơn hàng được khởi tạo' },
    { key: 'LOADED', label: 'Đã xếp hàng lên', desc: 'Hàng đã bốc lên xe/ghe' },
    { key: 'DELIVERING', label: 'Đang giao', desc: 'Đang trên đường vận chuyển' },
    { key: 'DELIVERED', label: 'Đã giao', desc: 'Giao hàng thành công' }
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'CREATED': return 0;
      case 'LOADED': return 1;
      case 'DELIVERING': return 2;
      case 'DELIVERED': return 3;
      default: return -1;
    }
  };

  const currentStageIndex = tracking?.delivery ? getStageIndex(tracking.delivery.delivery_status) : -1;

  // Render Page 1: Verification Form
  const renderVerificationForm = () => (
    <div className="max-w-xl mx-auto" id="portal-verification-form">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
          <h2 className="text-2xl font-bold tracking-tight">Tra Cứu Khách Hàng</h2>
          <p className="text-emerald-100 text-xs mt-2 leading-relaxed">
            Nhập thông tin in trên phiếu xuất kho hoặc hóa đơn giao nhận để kiểm tra tiến độ giao gạch, xem tổng dư nợ và thực hiện thanh toán trực tuyến.
          </p>
        </div>

        <form onSubmit={handleSearch} className="p-8 space-y-6">
          {/* Phone Input */}
          <div>
            <label htmlFor="search-phone" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Số điện thoại mua hàng <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Phone className="w-5 h-5" />
              </span>
              <input
                id="search-phone"
                type="tel"
                required
                placeholder="Ví dụ: 0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-900 transition-all text-sm font-medium"
              />
            </div>
          </div>

          {/* Order Code Input */}
          <div>
            <label htmlFor="search-order-code" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Mã hóa đơn / Mã đơn hàng <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Search className="w-5 h-5" />
              </span>
              <input
                id="search-order-code"
                type="text"
                required
                placeholder="Ví dụ: ORD-1001"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-gray-900 transition-all text-sm font-mono placeholder:font-sans uppercase"
              />
            </div>
          </div>

          {/* Search Button */}
          <button
            id="btn-search-order"
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-600/15 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer text-sm"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Đang tra cứu dữ liệu...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>Tra Cứu Thông Tin</span>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="mt-6 text-center text-xs text-gray-400 flex items-center justify-center gap-1">
        <span>Bảo mật dữ liệu trực tuyến • VLXD Bình An © 2026</span>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 md:px-6" id="portal-root">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <span className="bg-emerald-50 text-emerald-700 font-bold tracking-wider uppercase text-[10px] px-3 py-1 rounded-full border border-emerald-100">
          Cổng Tra Cứu Trực Tuyến Khách Hàng
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-3">
          VLXD BÌNH AN
        </h1>
        <p className="text-gray-500 mt-1.5 max-w-md mx-auto text-xs">
          Tra cứu hành trình vận chuyển, kiểm tra công nợ chi tiết và thanh toán hóa đơn nhanh chóng qua mã QR động.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Error notification */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-rose-800 max-w-xl mx-auto mb-6"
            id="portal-error"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Tra cứu thất bại</p>
              <p className="text-xs text-rose-600 mt-1">{error}</p>
            </div>
          </motion.div>
        )}

        {/* PAGE 1 vs PAGE 2 */}
        {!tracking ? (
          <motion.div
            key="verification"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            {renderVerificationForm()}
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
            id="portal-dashboard"
          >
            {/* Header / Customer Summary Bar */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setTracking(null)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors mb-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại tra cứu</span>
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-base border border-emerald-100">
                    {tracking.customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Xin chào quý khách</p>
                    <h2 className="text-lg font-bold text-gray-900 leading-tight">
                      {tracking.customer.name}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Du_No_Hien_Tai card */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-gray-100 w-full md:w-auto min-w-[240px]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="text-gray-500 text-xs font-medium block">Dư Nợ Hiện Tại (Store Debt)</span>
                    <strong className="text-xl font-black text-slate-800 tracking-tight block mt-0.5">
                      {(tracking.customer.current_debt ?? 0).toLocaleString('vi-VN')} VNĐ
                    </strong>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-200/50 text-slate-700 flex items-center justify-center shrink-0">
                    <Coins className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Progress Stepper */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
                Tiến Độ Giao Nhận Hàng Hóa
              </h3>

              {!tracking.delivery ? (
                <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                  <Clock className="w-10 h-10 text-amber-500 mx-auto mb-2 animate-pulse" />
                  <p className="text-sm font-bold text-gray-800">Đơn hàng đang chờ xếp bến</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                    Thông tin bốc dỡ hàng hóa và xe/ghe vận chuyển đang được sắp xếp. Cửa hàng sẽ cập nhật hành trình lập tức khi tài xế khởi hành.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* STEPPER STEPS */}
                  <div className="relative">
                    {/* Progress Connecting Line */}
                    <div className="absolute top-4 left-[40px] right-[40px] h-1 bg-gray-100 -z-10 hidden md:block">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-700 rounded-full" 
                        style={{ width: `${(currentStageIndex / (statusStages.length - 1)) * 100}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4">
                      {statusStages.map((stage, idx) => {
                        const isCompleted = idx <= currentStageIndex;
                        const isCurrent = idx === currentStageIndex;
                        return (
                          <div key={stage.key} className="flex md:flex-col items-center md:text-center gap-4 md:gap-3 flex-1">
                            {/* Circle Node */}
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              isCompleted 
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                                : 'bg-white border-gray-200 text-gray-400'
                            }`}>
                              {idx < currentStageIndex ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : isCurrent ? (
                                <Truck className="w-4 h-4 animate-bounce" />
                              ) : (
                                <span className="text-xs font-bold">{idx + 1}</span>
                              )}
                            </div>

                            {/* Stage Label */}
                            <div className="flex-1 md:flex-none">
                              <p className={`text-xs font-bold uppercase tracking-wide ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                                {stage.label}
                              </p>
                              <p className="text-[11px] text-gray-400 mt-0.5 md:max-w-[140px] mx-auto leading-tight">
                                {stage.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTIVE VEHICLE & DRIVER INFO */}
                  <div className="bg-emerald-50/40 rounded-2xl border border-emerald-100 p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                          {tracking.delivery.transport_asset_plate.includes('LA') || tracking.delivery.transport_asset_plate.includes('TG') ? (
                            <Anchor className="w-4 h-4" />
                          ) : (
                            <Truck className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-gray-400">Phương tiện giao nhận</p>
                          <strong className="text-gray-800 text-sm">
                            {tracking.delivery.transport_asset_name} ({tracking.delivery.transport_asset_plate})
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-gray-400">Tài xế lái chính</p>
                          <strong className="text-gray-800 text-sm">
                            {tracking.delivery.driver_name}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-gray-400">Số điện thoại liên hệ</p>
                          <a 
                            href={`tel:${tracking.delivery.driver_phone}`} 
                            className="text-emerald-700 hover:underline text-sm font-bold block"
                          >
                            {tracking.delivery.driver_phone}
                          </a>
                        </div>
                      </div>

                      {tracking.delivery.crew_members && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-gray-400">Nhân viên bốc xếp phụ</p>
                            <strong className="text-gray-800 text-sm">
                              {tracking.delivery.crew_members}
                            </strong>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-gray-400">Thời gian bốc hàng</p>
                          <strong className="text-gray-800">
                            {new Date(tracking.delivery.dispatched_at).toLocaleString('vi-VN')}
                          </strong>
                        </div>
                      </div>

                      {tracking.delivery.completed_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-gray-400">Giao hàng hoàn tất lúc</p>
                            <strong className="text-emerald-700 font-bold">
                              {new Date(tracking.delivery.completed_at).toLocaleString('vi-VN')}
                            </strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* TWO COLUMNS: DETAILS vs PAYMENT */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* LEFT COLUMN: ORDER DETAILS & PRODUCTS (3/5 width) */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Order Information Card */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                    <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-5 h-5 text-emerald-600" />
                      Thông Tin Hóa Đơn Chi Tiết
                    </h3>
                    <span className="text-[11px] font-mono text-gray-400">
                      Ngày lập: {new Date(tracking.order.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  {/* Customer Information Block */}
                  <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block mb-0.5">Mã đơn hàng</span>
                      <strong className="text-gray-900 text-sm font-mono tracking-wider">{tracking.order.order_code}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block mb-0.5">Họ tên khách hàng</span>
                      <strong className="text-gray-900 text-sm">{tracking.customer.name}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block mb-0.5">Số điện thoại nhận</span>
                      <strong className="text-gray-900 text-sm">{tracking.customer.phone}</strong>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-gray-400 block mb-1">Địa chỉ giao nhận gạch</span>
                      <div className="flex items-start gap-1 text-gray-800 font-semibold leading-relaxed">
                        <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        <span>{tracking.customer.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Invoice Summary & Balance Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] text-gray-400 font-semibold block uppercase">Tổng mặt hàng</span>
                      <strong className="text-base font-bold text-gray-900 mt-1 block">
                        {tracking.items.reduce((acc, i) => acc + i.quantity_boxes, 0)} hộp
                      </strong>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] text-gray-400 font-semibold block uppercase">Chiết khấu</span>
                      <strong className="text-base font-bold text-rose-600 mt-1 block">
                        {tracking.order.discount_amount.toLocaleString('vi-VN')}đ
                      </strong>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] text-gray-400 font-semibold block uppercase">Đã thanh toán</span>
                      <strong className="text-base font-bold text-emerald-600 mt-1 block">
                        {tracking.order.paid_amount.toLocaleString('vi-VN')}đ
                      </strong>
                    </div>
                    <div className="p-3 bg-rose-50 rounded-xl border border-rose-100">
                      <span className="text-[10px] text-rose-500 font-bold block uppercase">Còn lại thanh toán</span>
                      <strong className="text-base font-extrabold text-rose-600 mt-1 block">
                        {tracking.order.debt_amount.toLocaleString('vi-VN')}đ
                      </strong>
                    </div>
                  </div>

                  {/* List of Purchased Products */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                      Sản phẩm đã mua (Purchased Items)
                    </h4>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-left text-xs text-gray-600">
                        <thead>
                          <tr className="bg-slate-50 text-gray-500 border-b border-gray-100 font-bold uppercase text-[10px] tracking-wider">
                            <th className="p-3">Tên hàng (`Ten_Hang`)</th>
                            <th className="p-3 text-right">Số lượng (`So_Luong`)</th>
                            <th className="p-3 text-center">Đơn vị bán (`Don_Vi_Ban`)</th>
                            <th className="p-3 text-right">Thành tiền (`Thanh_Tien`)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {tracking.items.map((item, idx) => (
                            <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                              <td className="p-3">
                                <div className="font-semibold text-gray-900">{item.name}</div>
                                <div className="text-[10px] text-gray-400 font-mono mt-0.5">{item.sku}</div>
                              </td>
                              <td className="p-3 text-right font-bold text-gray-900">
                                {item.quantity_boxes}
                              </td>
                              <td className="p-3 text-center">
                                <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded text-[10px] uppercase">
                                  Hộp
                                </span>
                              </td>
                              <td className="p-3 text-right font-extrabold text-slate-800 text-sm">
                                {item.subtotal.toLocaleString('vi-VN')}đ
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-slate-50/50 font-bold border-t border-gray-100">
                            <td colSpan={3} className="p-3 text-right text-gray-500 uppercase text-[10px]">Tổng hóa đơn</td>
                            <td className="p-3 text-right font-black text-gray-900 text-base">
                              {tracking.order.total_amount.toLocaleString('vi-VN')}đ
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>

                {/* E-Invoice Download Hook Block */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 leading-tight">Xuất & Tải Hóa Đơn Điện Tử (E-Invoice Hook)</h4>
                      <p className="text-xs text-gray-400 mt-0.5">Tải tệp hóa đơn điện tử chính thức từ hệ thống MISA / VNPT điện tử.</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <button
                      type="button"
                      disabled={invoiceLoading}
                      onClick={handleEInvoiceDownload}
                      className="flex-1 py-3 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {invoiceLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Đang kết nối cổng hóa đơn...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Tải hóa đơn điện tử</span>
                        </>
                      )}
                    </button>
                    
                    {invoiceUrl && (
                      <a
                        href={invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3 px-5 border border-gray-200 text-gray-700 font-bold text-xs rounded-2xl hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-all"
                      >
                        <span>Mở liên kết gốc</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Message displays dynamic response or processing notification */}
                  {(invoiceMessage || !invoiceUrl) && (
                    <div className="p-3.5 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center gap-2 text-blue-800 text-xs font-semibold">
                      <Clock className="w-4 h-4 text-blue-600 animate-pulse shrink-0" />
                      <span>{invoiceMessage || "Hóa đơn đang được xử lý trên hệ thống"}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: VIETQR PAYMENT GENERATOR (2/5 width) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Dynamic VietQR generator */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex items-center gap-2 pb-3 border-b border-gray-50">
                      <CreditCard className="w-5 h-5 text-emerald-600" />
                      <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                        Quét Mã VietQR Thanh Toán
                      </h3>
                    </div>

                    {/* Unpaid balance validation */}
                    {tracking.order.debt_amount === 0 ? (
                      <div className="text-center py-12 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 border-4 border-emerald-50">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h4 className="font-bold text-emerald-800 text-sm">Đã Thanh Toán Đầy Đủ</h4>
                        <p className="text-xs text-gray-500 mt-2 max-w-[240px] mx-auto leading-relaxed">
                          Hóa đơn của quý khách đã được đối soát thanh toán đủ trên hệ thống. Trân trọng cảm ơn!
                        </p>
                      </div>
                    ) : qrData ? (
                      <div className="space-y-5 pt-3">
                        
                        {/* Dynamic VietQR display */}
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center flex flex-col items-center">
                          <div className="relative group bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                            <img 
                              src={showStaticFallback 
                                ? "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=CONGTYVLXDBINHAN" 
                                : qrData.qr_url
                              } 
                              alt="VietQR Code" 
                              className="w-full max-w-[210px] aspect-square rounded-xl bg-white"
                              referrerPolicy="no-referrer"
                            />
                            {showStaticFallback && (
                              <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[0.5px] rounded-2xl flex items-center justify-center pointer-events-none" />
                            )}
                          </div>
                          <span className="text-[10px] text-gray-400 mt-3 font-semibold block uppercase tracking-wide">
                            {showStaticFallback ? "Đang xem: QR Static Dự Phòng" : "Hệ Thống VietQR Tự Động"}
                          </span>
                          <p className="text-[10px] text-gray-400 mt-1 max-w-[200px] mx-auto leading-normal">
                            Quét bằng ứng dụng Ngân hàng (VCB, Techcom, MB,...) hoặc Ví MoMo để tự điền số tiền và nội dung.
                          </p>
                        </div>

                        {/* Static Fallback Toggle Options */}
                        <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl text-xs">
                          <span className="text-gray-500 font-medium">Bạn gặp lỗi quét mã?</span>
                          <button
                            type="button"
                            onClick={() => setShowStaticFallback(!showStaticFallback)}
                            className="text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer"
                          >
                            {showStaticFallback ? "Sử dụng QR Động" : "Hiện QR Dự Phòng"}
                          </button>
                        </div>

                        {/* Transfer details table */}
                        <div className="bg-slate-50 rounded-2xl p-4 space-y-3 text-xs border border-gray-100">
                          <div className="flex justify-between items-center py-1 border-b border-dashed border-gray-200">
                            <span className="text-gray-400">Đơn vị thụ hưởng:</span>
                            <span className="font-bold text-gray-800 text-right text-[11px] uppercase">
                              {qrData.account_name}
                            </span>
                          </div>

                          <div className="flex justify-between items-center py-1 border-b border-dashed border-gray-200">
                            <span className="text-gray-400">Số tài khoản:</span>
                            <div className="flex items-center gap-1.5 font-mono text-gray-900">
                              <span className="font-bold text-sm bg-white border border-gray-100 px-1.5 py-0.5 rounded">
                                {qrData.account_num}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(qrData.account_num, 'acc')}
                                className="p-1 hover:bg-white text-gray-400 hover:text-emerald-600 rounded transition-colors cursor-pointer"
                                title="Sao chép số tài khoản"
                              >
                                {copiedAcc ? (
                                  <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="flex justify-between items-center py-1 border-b border-dashed border-gray-200">
                            <span className="text-gray-400">Ngân hàng:</span>
                            <strong className="text-gray-800">Vietcombank (VCB)</strong>
                          </div>

                          <div className="flex justify-between items-center py-1 border-b border-dashed border-gray-200">
                            <span className="text-gray-400">Số tiền gạch dư:</span>
                            <div className="flex items-center gap-1.5 font-mono text-rose-600">
                              <span className="font-black text-sm bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded">
                                {tracking.order.debt_amount.toLocaleString('vi-VN')} VNĐ
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(tracking.order.debt_amount.toString(), 'amount')}
                                className="p-1 hover:bg-white text-gray-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                                title="Sao chép số tiền"
                              >
                                {copiedAmount ? (
                                  <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="flex justify-between items-start gap-2 py-1">
                            <span className="text-gray-400 shrink-0 mt-0.5">Nội dung CK:</span>
                            <div className="flex items-center gap-1.5 font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded text-[11px] text-right break-all max-w-[180px]">
                              <span className="font-bold">PAY ORD {qrData.order_code}</span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`PAY ORD ${qrData.order_code}`, 'desc')}
                                className="p-1 hover:bg-white text-emerald-500 rounded transition-colors shrink-0 cursor-pointer"
                                title="Sao chép nội dung chuyển khoản"
                              >
                                {copiedDesc ? (
                                  <ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Manual Copy UX block */}
                        <div className="space-y-2 pt-1">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(qrData.account_num, 'acc')}
                            className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-gray-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {copiedAcc ? (
                              <>
                                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                                <span className="text-emerald-700">Đã sao chép Số Tài Khoản!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 text-slate-400" />
                                <span>Sao chép Số Tài Khoản (Copy Acc No)</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => copyToClipboard(tracking.order.debt_amount.toString(), 'amount')}
                            className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-gray-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {copiedAmount ? (
                              <>
                                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                                <span className="text-emerald-700">Đã sao chép Số Tiền!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 text-slate-400" />
                                <span>Sao chép Số Tiền ({tracking.order.debt_amount.toLocaleString('vi-VN')}đ)</span>
                              </>
                            )}
                          </button>
                        </div>

                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <svg className="animate-spin h-6 w-6 text-emerald-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <p className="text-xs text-gray-400">Đang khởi tạo mã quét VietQR an toàn...</p>
                      </div>
                    )}
                  </div>

                  {/* Merchant Safeguard Policy */}
                  <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/60 text-[10px] text-amber-800 leading-relaxed flex gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Khuyến cáo bảo mật:</strong> Quý khách chỉ thanh toán đúng số dư nợ còn lại và ghi chính xác mã hóa đơn để hệ thống tự động gạch nợ nhanh chóng trong vòng 5 phút.
                    </span>
                  </div>
                </div>

              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
