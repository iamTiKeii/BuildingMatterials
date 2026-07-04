import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Order, Customer, Product, OrderItem } from '../types';
import { 
  Clipboard, 
  FileText, 
  X, 
  DollarSign, 
  Check, 
  Search,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  QrCode,
  Layers,
  Printer
} from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Loading & notification states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'>('ALL');

  // Sub-items mapping for expansion
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [expandedItems, setExpandedItems] = useState<OrderItem[]>([]);
  const [expandedLoading, setExpandedLoading] = useState(false);

  // Debt pay off modal states
  const [showPaybackModal, setShowPaybackModal] = useState(false);
  const [paybackCustomer, setPaybackCustomer] = useState<Customer | null>(null);
  const [paybackAmount, setPaybackAmount] = useState<number>(0);
  const [paybackRef, setPaybackRef] = useState<string>('');

  // Invoice status per order
  const [issuedInvoices, setIssuedInvoices] = useState<Record<number, { provider: string; invoice_number: string; invoice_url: string }>>({});

  // VietQR modal states
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrOrderCode, setQrOrderCode] = useState('');
  const [qrAmount, setQrAmount] = useState<number>(0);
  const [qrImage, setQrImage] = useState<string>('');
  const [qrLoading, setQrLoading] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const o = await apiService.getOrders();
      const c = await apiService.getCustomers();
      const p = await apiService.getProducts();
      setOrders(o.sort((a, b) => b.id - a.id));
      setCustomers(c);
      setProducts(p);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải danh sách dữ liệu hóa đơn.');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderExpand = async (orderId: number) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      setExpandedItems([]);
      return;
    }

    setExpandedOrderId(orderId);
    setExpandedLoading(true);
    try {
      const items = await apiService.getOrderItems(orderId);
      setExpandedItems(items);
    } catch (err) {
      console.error('Failed to load order items', err);
    } finally {
      setExpandedLoading(false);
    }
  };

  // PAYBACK MODAL
  const openPayback = (customer: Customer, order?: Order) => {
    setPaybackCustomer(customer);
    setPaybackAmount(order ? order.debt_amount : customer.current_debt);
    setPaybackRef(order ? order.order_code : 'Thu hồi nợ thông thường');
    setShowPaybackModal(true);
  };

  const handlePaybackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paybackCustomer || paybackAmount <= 0) return;

    setLoading(true);
    try {
      await apiService.receiveDebtPayment({
        partner_type: 'CUSTOMER',
        partner_id: paybackCustomer.id,
        amount: paybackAmount,
        reference_id: paybackRef
      });
      setSuccessMsg(`Đã thu hồi nợ thành công số tiền ${paybackAmount.toLocaleString('vi-VN')}đ từ đại lý ${paybackCustomer.name}!`);
      setShowPaybackModal(false);
      loadInitialData();
    } catch (err: any) {
      setError(err.message || 'Lỗi xử lý thanh toán nợ.');
    } finally {
      setLoading(false);
    }
  };

  // ELECTRONIC INVOICE MISA
  const handleIssueInvoice = async (orderId: number) => {
    try {
      const res = await apiService.issueEInvoice(orderId, 'MISA');
      setIssuedInvoices(prev => ({
        ...prev,
        [orderId]: {
          provider: res.provider,
          invoice_number: res.invoice_number,
          invoice_url: res.invoice_url
        }
      }));
      setSuccessMsg(`Đã xuất & đồng bộ hóa đơn MISA số ${res.invoice_number} thành công!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Lỗi liên kết xuất hóa đơn điện tử MISA.');
    }
  };

  // GENERATE VIETQR
  const handleGenerateQR = async (order: Order) => {
    setQrLoading(true);
    setQrOrderCode(order.order_code);
    setQrAmount(order.debt_amount);
    setShowQRModal(true);

    try {
      // Simulate or hit VietQR callback with current debt
      const res = await apiService.getVietQR(order.id);
      setQrImage(res.qr_url);
    } catch (err: any) {
      console.error(err);
      // Fallback local QR template
      setQrImage(`https://api.vietqr.io/image/970415-1132244556-99LgS7e.jpg?accountName=VLXD%20BINH%20AN&amount=${order.debt_amount}&addInfo=THANH%20TOAN%20${order.order_code}`);
    } finally {
      setQrLoading(false);
    }
  };

  // Print invoice simulator
  const handlePrintInvoice = (order: Order) => {
    const cust = customers.find(c => c.id === order.customer_id);
    const invoiceUrl = `/portal?search=${order.order_code}`;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>In hóa đơn ${order.order_code}</title>
          <style>
            body { font-family: monospace; padding: 20px; color: #000; }
            .header { text-align: center; margin-bottom: 20px; }
            .meta { margin-bottom: 20px; }
            .table { w-full; border-collapse: collapse; margin-bottom: 20px; }
            th, td { border-bottom: 1px dashed #000; padding: 8px; text-align: left; }
            .total { text-align: right; font-weight: bold; }
            .footer { text-align: center; margin-top: 40px; font-size: 11px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>BÌNH AN ERP - VLXD</h2>
            <p>Địa chỉ: Kênh Chợ Lách, Bến Tre</p>
            <p>Hotline: 0911.000.222</p>
            <hr/>
            <h3>PHIẾU XUẤT KHO / HÓA ĐƠN</h3>
            <h4>Mã đơn: ${order.order_code}</h4>
          </div>
          <div class="meta">
            <p>Khách hàng: ${cust?.name || 'N/A'}</p>
            <p>SĐT: ${cust?.phone || 'N/A'}</p>
            <p>Địa chỉ: ${cust?.address || 'N/A'}</p>
            <p>Ngày lập: ${new Date(order.created_at).toLocaleString('vi-VN')}</p>
          </div>
          <div class="footer">
            <p>Tra cứu trực tuyến cổng khách hàng: <b>${window.location.origin}${invoiceUrl}</b></p>
            <p>Cảm ơn Quý khách đã ủng hộ gạch men Bình An!</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Helpers
  const getCustomerName = (id: number) => {
    const c = customers.find(cust => cust.id === id);
    return c ? c.name : 'Vãng Lai';
  };

  const getCustomerPhone = (id: number) => {
    const c = customers.find(cust => cust.id === id);
    return c ? c.phone : 'N/A';
  };

  const getPaymentStatusBadge = (status: Order['payment_status']) => {
    switch (status) {
      case 'UNPAID':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 rounded-full border border-rose-100">Chưa trả</span>;
      case 'PARTIALLY_PAID':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-700 rounded-full border border-amber-100">Trả một phần</span>;
      case 'PAID':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">Đã thanh toán</span>;
    }
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const cust = customers.find(c => c.id === order.customer_id);
    const matchesSearch = 
      order.order_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cust && cust.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cust && cust.phone.includes(searchTerm));

    if (!matchesSearch) return false;
    if (statusFilter === 'ALL') return true;
    return order.payment_status === statusFilter;
  });

  return (
    <div className="space-y-6" id="admin-orders-root">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-500" />
            Hóa Đơn & Sổ Nợ Đại Lý
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tra cứu công nợ gối đầu phát sinh, kết xuất hóa đơn điện tử MISA, ghi nhận trả nợ, in phiếu xuất và quét QR thanh toán nhanh.
          </p>
        </div>
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-semibold" id="orders-alert-success">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold" id="orders-alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {/* FILTER & SEARCH ROW */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Search */}
        <div className="w-full md:w-96 relative">
          <Search className="w-4.5 h-4.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="orders-search-input"
            type="text"
            placeholder="Tìm theo mã đơn, tên đại lý hoặc số điện thoại..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {(['ALL', 'UNPAID', 'PARTIALLY_PAID', 'PAID'] as const).map((tab) => (
            <button
              id={`filter-tab-${tab}`}
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'ALL' && 'Tất Cả'}
              {tab === 'UNPAID' && 'Chưa Thanh Toán'}
              {tab === 'PARTIALLY_PAID' && 'Nợ Gối Đầu'}
              {tab === 'PAID' && 'Đã Trả Hết'}
            </button>
          ))}
        </div>
      </div>

      {/* CORE DATA TABLE */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold uppercase border-b border-gray-100">
              <tr>
                <th className="p-4 text-center">Mã Đơn Hàng</th>
                <th className="p-4">Đại Lý Khách Hàng</th>
                <th className="p-4 text-right">Tổng Thanh Toán</th>
                <th className="p-4 text-right">Đã Trả Trước</th>
                <th className="p-4 text-right">Nợ Phát Sinh</th>
                <th className="p-4 text-center">Trạng Thái Nợ</th>
                <th className="p-4 text-center">Hóa Đơn Điện Tử</th>
                <th className="p-4 text-center">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400 font-medium">
                    Đang truy suất sổ nợ và hóa đơn gạch men...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400 font-medium">
                    Không tìm thấy hóa đơn nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const cust = customers.find(c => c.id === order.customer_id);
                  const isExpanded = expandedOrderId === order.id;
                  const hasEInvoice = issuedInvoices[order.id] !== undefined;

                  return (
                    <React.Fragment key={order.id}>
                      <tr className={`hover:bg-gray-50/50 transition-all ${isExpanded ? 'bg-indigo-50/5' : ''}`}>
                        
                        {/* Order Code */}
                        <td className="p-4 text-center">
                          <button
                            id={`btn-expand-${order.id}`}
                            onClick={() => handleOrderExpand(order.id)}
                            className="px-3 py-1.5 bg-gray-50 hover:bg-gray-150 text-slate-800 font-extrabold font-mono rounded-lg border border-gray-200 cursor-pointer text-center inline-block"
                          >
                            {order.order_code}
                          </button>
                        </td>

                        {/* Customer details */}
                        <td className="p-4">
                          <p className="font-bold text-gray-900">{getCustomerName(order.customer_id)}</p>
                          <p className="text-[10px] text-gray-400 font-mono">SĐT: {getCustomerPhone(order.customer_id)}</p>
                        </td>

                        {/* Financial figures */}
                        <td className="p-4 text-right font-bold text-gray-950">
                          {order.total_amount.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="p-4 text-right font-semibold text-emerald-700">
                          {order.paid_amount.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="p-4 text-right font-extrabold text-rose-600">
                          {order.debt_amount.toLocaleString('vi-VN')}đ
                        </td>

                        {/* Debt state */}
                        <td className="p-4 text-center">
                          {getPaymentStatusBadge(order.payment_status)}
                        </td>

                        {/* MISA Sync electronic invoice */}
                        <td className="p-4 text-center">
                          {hasEInvoice ? (
                            <a
                              id={`einvoice-link-${order.id}`}
                              href={issuedInvoices[order.id].invoice_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg font-bold border border-blue-100 text-[10px] inline-flex items-center gap-0.5"
                            >
                              MISA #{issuedInvoices[order.id].invoice_number}
                            </a>
                          ) : (
                            <button
                              id={`btn-issue-misa-${order.id}`}
                              onClick={() => handleIssueInvoice(order.id)}
                              className="px-2 py-1 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 rounded-lg font-bold border border-gray-200 transition-all cursor-pointer text-[10px]"
                            >
                              Đẩy MISA
                            </button>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* QR code trigger for remaining debt */}
                            {order.debt_amount > 0 && (
                              <button
                                id={`btn-qr-${order.id}`}
                                onClick={() => handleGenerateQR(order)}
                                className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-100 cursor-pointer"
                                title="Hiện mã VietQR thanh toán nhanh"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* Print Invoice simulator */}
                            <button
                              id={`btn-print-${order.id}`}
                              onClick={() => handlePrintInvoice(order)}
                              className="p-1.5 bg-gray-50 hover:bg-gray-150 text-gray-700 rounded-lg border border-gray-200 cursor-pointer"
                              title="In phiếu xuất kho (có link tra cứu)"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {/* Pay off some debt */}
                            {order.debt_amount > 0 && cust && (
                              <button
                                id={`btn-pay-${order.id}`}
                                onClick={() => openPayback(cust, order)}
                                className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer flex items-center gap-0.5 shadow-sm"
                              >
                                <DollarSign className="w-3 h-3" />
                                Trả Nợ
                              </button>
                            )}
                          </div>
                        </td>

                      </tr>

                      {/* Expand details view */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={8} className="bg-slate-50/50 p-4">
                            <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-inner">
                              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-indigo-500" />
                                Chi tiết mặt hàng xuất kho đơn {order.order_code}
                              </h4>
                              {expandedLoading ? (
                                <div className="text-center py-4 text-gray-400 text-xs">
                                  Đang tải dữ liệu từ máy chủ/Google Sheet...
                                </div>
                              ) : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-xs text-left">
                                    <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                                      <tr>
                                        <th className="p-3">Dòng Sản Phẩm</th>
                                        <th className="p-3 text-right">Số lượng (hộp)</th>
                                        <th className="p-3 text-right">Đơn giá sỉ</th>
                                        <th className="p-3 text-right">Thành tiền dòng</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 text-gray-800">
                                      {expandedItems.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/20">
                                          <td className="p-3">
                                            <span className="font-semibold text-slate-900 block">{item.name}</span>
                                            <span className="text-[10px] text-gray-400 font-mono">SKU: {item.sku}</span>
                                          </td>
                                          <td className="p-3 text-right font-mono font-bold text-gray-800">{item.quantity_boxes} hộp</td>
                                          <td className="p-3 text-right font-semibold text-gray-600">{item.unit_price.toLocaleString('vi-VN')}đ</td>
                                          <td className="p-3 text-right font-extrabold text-slate-900">{item.subtotal.toLocaleString('vi-VN')}đ</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIETQR OVERLAY MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-gray-100 shadow-2xl relative text-center">
            <button
              id="btn-close-qr-modal"
              type="button"
              onClick={() => setShowQRModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-150 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide mb-1">
              Thanh Toán VietQR Lập Tức
            </h3>
            <p className="text-[10px] text-gray-400 mb-4">
              Mã giao dịch: <span className="font-mono font-bold text-gray-700">{qrOrderCode}</span>
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mx-auto max-w-[240px] flex items-center justify-center min-h-[240px]">
              {qrLoading ? (
                <div className="text-gray-400 text-xs animate-pulse font-medium">Đang kết nối cổng VietQR...</div>
              ) : (
                <img 
                  id="img-vietqr-payload"
                  src={qrImage} 
                  alt="VietQR code" 
                  className="w-full h-auto rounded-xl shadowReferrer"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            <div className="mt-4 space-y-1">
              <span className="text-[10px] text-gray-400 block">Số tiền cần thanh toán nợ:</span>
              <strong className="text-rose-600 text-lg font-extrabold block">
                {qrAmount.toLocaleString('vi-VN')}đ
              </strong>
            </div>

            <p className="text-[9px] text-slate-500 mt-3 leading-relaxed">
              * Quét bằng ứng dụng Ngân hàng bất kỳ (Vietcombank, MB, Techcombank...). Số tiền và thông tin chuyển khoản đã được mã hóa tự động để kích hoạt kế toán.
            </p>
          </div>
        </div>
      )}

      {/* DEBT PAYBACK RECORDING MODAL */}
      {showPaybackModal && paybackCustomer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-gray-100 relative">
            <button
              id="btn-close-payback-modal-orders"
              type="button"
              onClick={() => setShowPaybackModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handlePaybackSubmit} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Thu hồi sổ nợ đại lý</h3>
                  <p className="text-[10px] text-rose-600 font-bold">{paybackCustomer.name}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1.5 text-gray-600">
                <p>Khách hàng: <span className="font-bold text-gray-800">{paybackCustomer.name}</span></p>
                <p>Mã đơn hàng nợ: <span className="font-mono font-bold text-gray-800">{paybackRef}</span></p>
                <p>Tổng nợ hiện tại: <span className="font-mono font-extrabold text-rose-600">{paybackCustomer.current_debt.toLocaleString('vi-VN')}đ</span></p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Số tiền khách thanh toán (đ)</label>
                <input
                  id="payback-amount-field"
                  type="number"
                  step="10000"
                  max={paybackCustomer.current_debt}
                  min="1"
                  value={paybackAmount}
                  onChange={(e) => setPaybackAmount(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Chứng từ / Ghi chú</label>
                <input
                  id="payback-ref-field"
                  type="text"
                  placeholder="Ví dụ: Đại lý thanh toán mặt hoặc CK ngân hàng"
                  value={paybackRef}
                  onChange={(e) => setPaybackRef(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <button
                id="btn-payback-submit-action"
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? 'Đang cập nhật sổ nợ...' : 'Xác Nhận Thu Nợ & Giảm Dư Nợ'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
