import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Delivery, TransportAsset, Staff, Order } from '../types';
import { 
  Truck, 
  Anchor, 
  Compass, 
  User, 
  MapPin, 
  Plus, 
  Clock, 
  Navigation, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  RotateCw,
  Users,
  Check
} from 'lucide-react';

export default function AdminLogistics() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [assets, setAssets] = useState<TransportAsset[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Dispatch Form States
  const [selectedOrderId, setSelectedOrderId] = useState<number>(0);
  const [selectedAssetId, setSelectedAssetId] = useState<number>(0);
  const [selectedDriverId, setSelectedDriverId] = useState<number>(0);
  const [crewInput, setCrewInput] = useState<string>(''); // Comma separated staff IDs

  // Add Transport Asset Form State
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [assetName, setAssetName] = useState('');
  const [assetPlate, setAssetPlate] = useState('');
  const [assetType, setAssetType] = useState<'TRUCK' | 'BOAT'>('TRUCK');

  useEffect(() => {
    loadLogisticsData();
  }, []);

  const loadLogisticsData = async () => {
    setLoading(true);
    try {
      const d = await apiService.getDeliveries();
      const a = await apiService.getTransportAssets();
      const s = await apiService.getStaff();
      const o = await apiService.getOrders();
      
      setDeliveries(d.sort((x, y) => y.id - x.id));
      setAssets(a);
      setStaffList(s);
      setOrders(o);
    } catch (err: any) {
      setError(err.message || 'Lỗi tải dữ liệu logistics.');
    } finally {
      setLoading(false);
    }
  };

  // CREATE ASSET
  const handleAddAssetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim() || !assetPlate.trim()) {
      setError('Vui lòng nhập tên và biển số phương tiện.');
      return;
    }

    try {
      await apiService.addTransportAsset({
        name: assetName,
        plate: assetPlate,
        type: assetType
      });
      setSuccessMsg(`Đã đăng ký phương tiện ${assetName} thành công!`);
      setAssetName('');
      setAssetPlate('');
      setShowAddAsset(false);
      loadLogisticsData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi đăng ký phương tiện.');
    }
  };

  // DISPATCH
  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrderId === 0 || selectedAssetId === 0 || selectedDriverId === 0) {
      setError('Vui lòng lựa chọn đầy đủ Đơn hàng, Phương tiện và Tài xế phụ trách.');
      return;
    }

    setLoading(true);
    setError(null);

    // Parse crew members
    const crewIds = crewInput
      .split(',')
      .map(id => parseInt(id.trim()))
      .filter(id => !isNaN(id));

    try {
      await apiService.dispatchDelivery({
        order_id: selectedOrderId,
        transport_asset_id: selectedAssetId,
        leader_driver_id: selectedDriverId,
        crew_member_ids: crewIds
      });

      setSuccessMsg('Lập lệnh xuất bến thành công! Phương tiện đã chuyển sang trạng thái hoạt động.');
      
      // Reset forms
      setSelectedOrderId(0);
      setSelectedAssetId(0);
      setSelectedDriverId(0);
      setCrewInput('');
      
      loadLogisticsData();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.message || 'Lỗi tạo lệnh xuất bến.');
    } finally {
      setLoading(false);
    }
  };

  // STATE CHANGE PANEL
  const handleAdvanceStatus = async (deliveryId: number, currentStatus: Delivery['delivery_status']) => {
    let nextStatus: Delivery['delivery_status'];
    
    if (currentStatus === 'CREATED') nextStatus = 'LOADED';
    else if (currentStatus === 'LOADED') nextStatus = 'DELIVERING';
    else if (currentStatus === 'DELIVERING') nextStatus = 'DELIVERED';
    else return; // Already delivered

    try {
      await apiService.updateDeliveryStatus(deliveryId, nextStatus);
      setSuccessMsg(`Cập nhật trạng thái giao hàng thành: ${nextStatus === 'LOADED' ? 'Đã lên hàng' : nextStatus === 'DELIVERING' ? 'Đang trên đường' : 'Đã giao hàng và dọn kho'}!`);
      loadLogisticsData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi cập nhật tiến trình.');
    }
  };

  // Helpers
  const getAssetIcon = (type: 'TRUCK' | 'BOAT', size = 5) => {
    const sizeClass = `w-${size} h-${size}`;
    return type === 'BOAT' 
      ? <Anchor className={`${sizeClass} text-blue-600`} /> 
      : <Truck className={`${sizeClass} text-amber-600`} />;
  };

  const getAssetStatusBadge = (status: TransportAsset['status']) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-50 text-emerald-700 rounded border border-emerald-100">Sẵn sàng</span>;
      case 'ON_TRIP':
        return <span className="px-2 py-0.5 text-[9px] font-bold bg-blue-50 text-blue-700 rounded border border-blue-100">Đang chạy</span>;
      case 'MAINTENANCE':
        return <span className="px-2 py-0.5 text-[9px] font-bold bg-rose-50 text-rose-700 rounded border border-rose-100">Bảo trì</span>;
    }
  };

  const getDeliveryStatusBadge = (status: Delivery['delivery_status']) => {
    switch (status) {
      case 'CREATED':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-700 rounded-full border border-amber-100">Khởi tạo</span>;
      case 'LOADED':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-yellow-50 text-yellow-700 rounded-full border border-yellow-100">Đã bốc hàng</span>;
      case 'DELIVERING':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 text-blue-700 rounded-full border border-blue-100">Đang chạy</span>;
      case 'DELIVERED':
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">Thành công</span>;
    }
  };

  // Filter orders suitable for dispatching (PENDING or without delivery records yet)
  const availableOrders = orders.filter(o => 
    o.order_status === 'PENDING' && 
    !deliveries.some(d => d.order_id === o.id)
  );

  const availableVehicles = assets.filter(a => a.status === 'AVAILABLE');
  const drivers = staffList.filter(s => s.role === 'DRIVER');
  const helpers = staffList.filter(s => s.role !== 'DRIVER');

  return (
    <div className="space-y-6" id="admin-logistics-root">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vận Chuyển & Điều Phối Đội Xe</h1>
          <p className="text-xs text-gray-500 mt-1">Điều phối sà lan sông ngòi và xe tải đường bộ, cập nhật thời gian bốc xếp gạch men thực tế.</p>
        </div>

        <button
          id="btn-toggle-add-asset"
          onClick={() => setShowAddAsset(!showAddAsset)}
          className="w-full sm:w-auto px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 hover:text-gray-900 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {showAddAsset ? 'Đóng form' : 'Đăng ký xe/ghe mới'}
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-center gap-2 text-sm" id="alert-success">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-center gap-2 text-sm" id="alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ADD ASSET MODAL-LIKE DRAWER */}
      {showAddAsset && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm max-w-xl">
          <h3 className="font-bold text-sm text-gray-900 mb-4 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-600" />
            Đăng ký phương tiện giao nhận mới
          </h3>
          <form onSubmit={handleAddAssetSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-xs">
            <div>
              <label className="block text-gray-600 font-semibold mb-2">Tên gọi phương tiện</label>
              <input
                id="asset-input-name"
                type="text"
                placeholder="Ví dụ: Xe ben Thaco 5 tấn"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-600 font-semibold mb-2">Biển số xe / Số hiệu ghe</label>
              <input
                id="asset-input-plate"
                type="text"
                placeholder="Ví dụ: 51C-445.56"
                value={assetPlate}
                onChange={(e) => setAssetPlate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 uppercase font-mono font-bold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-600 font-semibold mb-2">Phân loại vận tải</label>
              <select
                id="asset-input-type"
                value={assetType}
                onChange={(e) => setAssetType(e.target.value as 'TRUCK' | 'BOAT')}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none font-semibold"
              >
                <option value="TRUCK">Xe tải bộ (TRUCK)</option>
                <option value="BOAT">Ghe/Sà lan sông (BOAT)</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                id="btn-add-asset-submit"
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer"
              >
                Xác Nhận Đăng Ký
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TWO COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* DISPATCH FORM (1 Col) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="pb-3 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">Lệnh xuất hàng điều phối</h2>
            <p className="text-[10px] text-gray-400 mt-0.5">Kết nối một hóa đơn chưa giao với xe tải và tài xế rảnh rỗi.</p>
          </div>

          <form onSubmit={handleDispatchSubmit} className="space-y-4 text-xs">
            {/* Order selector */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Chọn đơn hàng chờ giao</label>
              <select
                id="dispatch-order-select"
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-gray-800 font-medium focus:outline-none"
              >
                <option value="0">-- Nhấp chọn mã hóa đơn --</option>
                {availableOrders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.order_code} - Trị giá: {o.total_amount.toLocaleString('vi-VN')}đ (Nợ: {o.debt_amount.toLocaleString('vi-VN')}đ)
                  </option>
                ))}
              </select>
              {availableOrders.length === 0 && (
                <p className="text-[10px] text-amber-600 font-medium mt-1 bg-amber-50 p-1.5 rounded">
                  Không còn đơn hàng nào rảnh rỗi chưa giao hoặc đang chờ bốc xe.
                </p>
              )}
            </div>

            {/* Vehicle selector */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Chọn xe tải / Sà lan trống</label>
              <select
                id="dispatch-asset-select"
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-gray-800 font-medium focus:outline-none"
              >
                <option value="0">-- Chọn phương tiện rảnh rỗi --</option>
                {availableVehicles.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.plate}) - {a.type === 'BOAT' ? 'Đường thủy' : 'Đường bộ'}
                  </option>
                ))}
              </select>
            </div>

            {/* Driver Selector */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Tài xế phụ trách</label>
              <select
                id="dispatch-driver-select"
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-gray-800 font-medium focus:outline-none"
              >
                <option value="0">-- Nhấp chọn tài xế chính --</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.fullname} ({d.phone})
                  </option>
                ))}
              </select>
            </div>

            {/* Crew Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Nhân viên bốc dỡ (Phụ xe)</label>
                <span className="text-[9px] text-gray-400">Danh sách mã, phân tách bằng dấu phẩy</span>
              </div>
              <input
                id="dispatch-crew-input"
                type="text"
                placeholder="Ví dụ: 2, 3 (ID nhân viên kho/phụ lái)"
                value={crewInput}
                onChange={(e) => setCrewInput(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono focus:outline-none"
              />

              {/* Display ID helpers helper lookup */}
              <div className="mt-2 p-2 bg-gray-50 rounded-lg text-[9px] text-gray-500 space-y-1">
                <span className="font-bold uppercase tracking-wide block text-gray-400">Gợi ý ID phụ kho bốc hàng:</span>
                {helpers.map(h => (
                  <span key={h.id} className="inline-block mr-2 font-semibold text-gray-600">
                    ID #{h.id}: {h.fullname} ({h.role})
                  </span>
                ))}
              </div>
            </div>

            <button
              id="btn-dispatch-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Compass className="w-4 h-4 animate-spin-slow" />
              Lập Lệnh Xuất Bến
            </button>
          </form>
        </div>

        {/* FLEET DASHBOARD & DISPATCH CONTROLLER (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* VEHICLE GRID */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100">Bảng Giám Sát Đội Xe & Ghe Vận Tải</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {assets.map(asset => (
                <div key={asset.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-3.5 shadow-sm">
                  <div className="p-3 bg-white rounded-xl shadow-inner shrink-0 border border-gray-100">
                    {getAssetIcon(asset.type, 6)}
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-gray-900">{asset.name}</p>
                    <p className="font-mono font-semibold text-gray-500">Số hiệu: {asset.plate}</p>
                    <div className="pt-1">{getAssetStatusBadge(asset.status)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE DISPATCHES TRACKER */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 pb-3 border-b border-gray-100">
              <h3 className="font-bold text-sm text-gray-900">Tiến Độ Điều Phối & Xuất Bến</h3>
            </div>
            
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                  <tr>
                    <th className="p-4">Mã Đơn</th>
                    <th className="p-4">Phương Tiện</th>
                    <th className="p-4">Nhân sự</th>
                    <th className="p-4 text-center">Tiến Độ</th>
                    <th className="p-4 text-center">Thao Tác Driver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {deliveries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-gray-400">
                        Chưa có lệnh bốc xếp/vận chuyển nào được tạo.
                      </td>
                    </tr>
                  ) : (
                    deliveries.map(del => {
                      const order = orders.find(o => o.id === del.order_id);
                      const asset = assets.find(a => a.id === del.transport_asset_id);
                      const driver = staffList.find(s => s.id === del.leader_driver_id);
                      
                      const isCompleted = del.delivery_status === 'DELIVERED';

                      return (
                        <tr key={del.id} className="hover:bg-gray-50/50 transition-all">
                          <td className="p-4 font-mono font-bold text-gray-900">
                            {order?.order_code || 'ORD-N/A'}
                          </td>
                          <td className="p-4">
                            <p className="font-semibold text-gray-900">{asset?.name}</p>
                            <p className="font-mono text-[10px] text-gray-400">{asset?.plate}</p>
                          </td>
                          <td className="p-4 text-xs">
                            <div className="flex items-center gap-1">
                              <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span className="font-semibold">{driver?.fullname || 'Driver'}</span>
                            </div>
                            <p className="text-[10px] text-gray-400 ml-4">SĐT: {driver?.phone}</p>
                          </td>
                          <td className="p-4 text-center">
                            {getDeliveryStatusBadge(del.delivery_status)}
                          </td>
                          <td className="p-4 text-center">
                            {isCompleted ? (
                              <span className="text-emerald-600 font-bold flex items-center justify-center gap-1">
                                <Check className="w-4 h-4 shrink-0" />
                                Hoàn tất
                              </span>
                            ) : (
                              <button
                                id={`btn-advance-status-${del.id}`}
                                onClick={() => handleAdvanceStatus(del.id, del.delivery_status)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-md transition-all cursor-pointer flex items-center justify-center gap-1 mx-auto"
                              >
                                <Play className="w-3 h-3 fill-white" />
                                {del.delivery_status === 'CREATED' && 'Lên Hàng (LOADED)'}
                                {del.delivery_status === 'LOADED' && 'Rời Bến (DELIVERING)'}
                                {del.delivery_status === 'DELIVERING' && 'Đã Giao (DELIVERED)'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
