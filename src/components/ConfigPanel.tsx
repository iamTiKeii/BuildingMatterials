import React, { useState, useEffect } from 'react';
import { apiService, getGASUrl, saveGASUrl, isUsingRealBackend } from '../apiService';
import { SystemConfig } from '../types';
import { 
  Settings, 
  Database, 
  Link2, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle, 
  Info, 
  CreditCard, 
  Globe 
} from 'lucide-react';

export default function ConfigPanel() {
  const [gasUrl, setGasUrl] = useState('');
  const [configs, setConfigs] = useState<SystemConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Individual config states
  const [bankBin, setBankBin] = useState('970436');
  const [accountNum, setAccountNum] = useState('1018889999');
  const [accountName, setAccountName] = useState('CONG TY VLXD BINH AN');
  const [wastageBuffer, setWastageBuffer] = useState('10');

  useEffect(() => {
    setGasUrl(getGASUrl());
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const c = await apiService.getConfig();
      setConfigs(c);
      
      const bin = c.find(cfg => cfg.key === 'bank_bin')?.value;
      const num = c.find(cfg => cfg.key === 'account_num')?.value;
      const name = c.find(cfg => cfg.key === 'account_name')?.value;
      const buffer = c.find(cfg => cfg.key === 'wastage_buffer_percent')?.value;

      if (bin) setBankBin(bin);
      if (num) setAccountNum(num);
      if (name) setAccountName(name);
      if (buffer) setWastageBuffer(buffer);
    } catch (err: any) {
      console.error('Failed to load configurations', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGASUrl = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      saveGASUrl(gasUrl);
      setSuccessMsg(
        gasUrl.trim() 
          ? 'Đã kết nối LIVE thành công với API Google Apps Script!' 
          : 'Đã chuyển sang chế độ Sandbox Offline lưu trữ trình duyệt.'
      );
      setTimeout(() => {
        setSuccessMsg(null);
        window.location.reload(); // Refresh to re-initialize service mode
      }, 1500);
    } catch (err: any) {
      setError('Lỗi cấu hình URL.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiService.updateConfig('bank_bin', bankBin);
      await apiService.updateConfig('account_num', accountNum);
      await apiService.updateConfig('account_name', accountName.toUpperCase());
      await apiService.updateConfig('wastage_buffer_percent', wastageBuffer);

      setSuccessMsg('Đã lưu các tham số cấu hình ERP thành công!');
      loadConfigs();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi cập nhật cấu hình.');
    } finally {
      setLoading(false);
    }
  };

  const isLive = isUsingRealBackend();

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="config-panel-root">
      
      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Thiết Lập Hệ Thống & API</h1>
        <p className="text-xs text-gray-500 mt-1">Cấu hình kết nối Google Apps Script, tài khoản thanh toán thụ hưởng VietQR và tỷ lệ hao hụt gạch lót.</p>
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

      {/* OPERATIONAL MODE INDICATOR */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row gap-4 items-start md:items-center justify-between ${
        isLive 
          ? 'bg-blue-50/50 border-blue-100 text-blue-900' 
          : 'bg-emerald-50/50 border-emerald-100 text-emerald-900'
      }`}>
        <div className="flex gap-4 items-start">
          <div className={`p-3 rounded-xl shrink-0 ${isLive ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
            <Database className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-1.5">
              <span>Chế độ vận hành:</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isLive ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'}`}>
                {isLive ? 'LIVE APPS SCRIPT PRODUCTION' : 'SANDBOX OFFLINE MODULAR'}
              </span>
            </h3>
            <p className="text-xs text-gray-500 max-w-xl leading-relaxed">
              {isLive 
                ? `Hệ thống ERP hiện đang liên kết trực tiếp với Web App Google Apps Script của bạn. Tất cả các hành động bốc dỡ hàng, tạo đơn, thay đổi tiến độ vận chuyển đều được lưu trữ trực tiếp lên Google Sheets.`
                : `Hệ thống đang chạy độc lập bằng cơ sở dữ liệu ảo cục bộ (LocalStorage) lưu trữ trong trình duyệt. Phù hợp cho việc kiểm thử tính năng lập đơn, bốc kho, tính gạch lót và tính lương nhanh chóng.`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* GAS API CONFIG */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
            <Link2 className="w-5 h-5 text-emerald-600" />
            Liên kết Google Apps Script
          </h3>

          <form onSubmit={handleSaveGASUrl} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-600 font-semibold mb-2">Đường dẫn Web App URL</label>
              <input
                id="config-gas-url"
                type="url"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={gasUrl}
                onChange={(e) => setGasUrl(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 font-mono text-gray-800 text-[11px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                Dán URL Deployment Web App sinh ra từ Google Apps Script của bạn để đồng bộ Sheets thực tế. Để trống để quay lại chạy giả lập offline.
              </p>
            </div>

            <button
              id="btn-save-gas-url"
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer"
            >
              Lưu Kết Nối Endpoint
            </button>
          </form>

          {/* INSTRUCTION */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-[10px] text-gray-500 space-y-2">
            <p className="font-bold text-gray-700 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Cách lấy Web App URL kết nối:
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Mở dự án Google Apps Script của bạn.</li>
              <li>Nhấp chọn **Deploy** (Triển khai) &gt; **New deployment** (Triển khai mới).</li>
              <li>Chọn loại triển khai là **Web app** (Ứng dụng web).</li>
              <li>Cấu hình: *Execute as:* **Me**, *Who has access:* **Anyone**.</li>
              <li>Copy đường dẫn URL kết thúc bằng `/exec` dán vào ô bên trên.</li>
            </ol>
          </div>
        </div>

        {/* BANK & VIETQR CONFIG */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            Cấu hình thụ hưởng VietQR
          </h3>

          <form onSubmit={handleSaveConfig} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Mã BIN Ngân hàng</label>
                <input
                  id="config-bank-bin"
                  type="text"
                  placeholder="Ví dụ: 970436 (VCB)"
                  value={bankBin}
                  onChange={(e) => setBankBin(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Số tài khoản nhận tiền</label>
                <input
                  id="config-account-num"
                  type="text"
                  placeholder="Ví dụ: 1018889999"
                  value={accountNum}
                  onChange={(e) => setAccountNum(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-mono font-bold focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1.5">Tên chủ tài khoản (Viết liền không dấu)</label>
              <input
                id="config-account-name"
                type="text"
                placeholder="Ví dụ: CONG TY VLXD BINH AN"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 uppercase font-bold text-gray-800 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-600 font-semibold mb-1.5">Hao hụt gạch lót sân / tường (%)</label>
              <input
                id="config-wastage-buffer"
                type="number"
                value={wastageBuffer}
                onChange={(e) => setWastageBuffer(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 font-bold focus:outline-none text-right"
                required
              />
              <p className="text-[9px] text-gray-400 mt-1">Dùng để tự động tính m² dư dôi bốc dỡ đề xuất cho kỹ sư công trình.</p>
            </div>

            <button
              id="btn-save-erp-configs"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer"
            >
              {loading ? 'Đang lưu trữ...' : 'Lưu Tham Số Hệ Thống'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
