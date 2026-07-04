import React, { useState, useEffect } from 'react';
import { apiService } from '../apiService';
import { Staff, StaffLeave, Payroll } from '../types';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Trash2,
  Activity,
  Calculator
} from 'lucide-react';

export default function AdminStaff() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [leaves, setLeaves] = useState<StaffLeave[]>([]);
  const [payrollHistory, setPayrollHistory] = useState<Payroll[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New Employee State
  const [fullname, setFullname] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Staff['role']>('DRIVER');
  const [baseSalary, setBaseSalary] = useState<number>(8000000);

  // Leave recording state
  const [leaveStaffId, setLeaveStaffId] = useState<number>(0);
  const [leaveDate, setLeaveDate] = useState<string>('2026-07-04');
  const [leaveReason, setLeaveReason] = useState<string>('');

  // Payroll Generator State
  const [payrollStaffId, setPayrollStaffId] = useState<number>(0);
  const [monthYear, setMonthYear] = useState<string>('07/2026');
  const [deductions, setDeductions] = useState<number>(0);
  const [activePayroll, setActivePayroll] = useState<Payroll | null>(null);

  useEffect(() => {
    loadHRData();
  }, []);

  const loadHRData = async () => {
    setLoading(true);
    try {
      const s = await apiService.getStaff();
      const l = await apiService.getLeaves();
      const p = await apiService.getPayrollHistory();

      setStaff(s);
      setLeaves(l);
      setPayrollHistory(p.sort((a,b) => b.id - a.id));
    } catch (err: any) {
      setError(err.message || 'Lỗi kết nối dữ liệu nhân sự.');
    } finally {
      setLoading(false);
    }
  };

  // ADD EMPLOYEE
  const handleAddEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname.trim() || !phone.trim()) {
      setError('Vui lòng nhập tên và số điện thoại nhân sự.');
      return;
    }

    try {
      await apiService.addStaff({
        fullname: fullname.trim(),
        phone: phone.trim(),
        role,
        base_salary: baseSalary
      });
      setSuccessMsg(`Đăng ký nhân viên ${fullname} thành công!`);
      
      // Reset
      setFullname('');
      setPhone('');
      setRole('DRIVER');
      setBaseSalary(8000000);

      loadHRData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi bốc nhân sự.');
    }
  };

  // RECORD LEAVE
  const handleRecordLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (leaveStaffId === 0 || !leaveDate || !leaveReason.trim()) {
      setError('Vui lòng điền đủ thông tin đăng ký nghỉ phép.');
      return;
    }

    try {
      await apiService.recordLeave({
        staff_id: leaveStaffId,
        leave_date: leaveDate,
        reason: leaveReason.trim()
      });

      const emp = staff.find(s => s.id === leaveStaffId);
      setSuccessMsg(`Ghi nhận ngày nghỉ ${leaveDate} cho ${emp?.fullname} thành công!`);
      
      // Reset
      setLeaveStaffId(0);
      setLeaveReason('');
      
      loadHRData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Lỗi ghi ngày phép.');
    }
  };

  // CALCULATE PAYROLL
  const handleGeneratePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (payrollStaffId === 0) {
      setError('Vui lòng chọn nhân viên cần tính lương.');
      return;
    }

    setLoading(true);
    try {
      // Direct API Trigger
      const res = await apiService.calculatePayroll(payrollStaffId, monthYear, deductions);
      setActivePayroll(res);
      setSuccessMsg(`Đã kết xuất bảng lương tháng ${monthYear} cho ${res.fullname}!`);
      loadHRData();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setError(err.message || 'Lỗi tính toán lương.');
    } finally {
      setLoading(false);
    }
  };

  // HELPERS
  const getRoleBadge = (roleName: Staff['role']) => {
    switch (roleName) {
      case 'ADMIN':
        return <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[9px] font-bold">Ban Giám Đốc</span>;
      case 'ACCOUNTS':
        return <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded text-[9px] font-bold">Kế Toán</span>;
      case 'WAREHOUSE':
        return <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[9px] font-bold">Thủ Kho</span>;
      case 'DRIVER':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[9px] font-bold">Tài xế / Captain</span>;
      case 'SALES':
        return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-bold">Bán Hàng</span>;
    }
  };

  const getStaffName = (id: number) => {
    const s = staff.find(emp => emp.id === id);
    return s ? s.fullname : 'N/A';
  };

  return (
    <div className="space-y-6" id="admin-staff-root">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Quản Lý Nhân Sự & Tiền Lương</h1>
        <p className="text-xs text-gray-500 mt-1">
          Theo dõi chuyên cần, đăng ký nghỉ phép không lương và lập bảng tổng hợp lương pro-rate tự động theo tháng (lấy chuẩn 26 ngày công).
        </p>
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

      {/* WORKSPACE SIDE-BY-SIDE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: STAFF LIST & DECLARE EMPLOYEE */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* DECLARE NEW EMPLOYEE */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              Khai báo nhân sự mới
            </h3>
            
            <form onSubmit={handleAddEmployeeSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Họ và tên nhân sự</label>
                <input
                  id="staff-input-name"
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn Hải"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Số điện thoại liên lạc</label>
                <input
                  id="staff-input-phone"
                  type="tel"
                  placeholder="Ví dụ: 0911000222"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 font-semibold mb-1.5">Vị trí đảm nhận</label>
                  <select
                    id="staff-input-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as Staff['role'])}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2 py-2.5 font-semibold focus:outline-none"
                  >
                    <option value="ADMIN">Ban Giám Đốc</option>
                    <option value="ACCOUNTS">Kế Toán</option>
                    <option value="WAREHOUSE">Thủ Kho</option>
                    <option value="DRIVER">Tài xế / Ghe</option>
                    <option value="SALES">Bán Hàng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-600 font-semibold mb-1.5">Lương cơ bản (đ)</label>
                  <input
                    id="staff-input-salary"
                    type="number"
                    step="500000"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2 py-2.5 font-bold focus:outline-none text-emerald-700 text-right"
                    required
                  />
                </div>
              </div>

              <button
                id="btn-add-staff-submit"
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer"
              >
                Ghi Danh Nhân Sự
              </button>
            </form>
          </div>

          {/* RECORD ABSENCE/LEAVE */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Đăng ký nghỉ phép (Vắng mặt)
            </h3>

            <form onSubmit={handleRecordLeaveSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Chọn nhân sự nghỉ</label>
                <select
                  id="leave-staff-select"
                  value={leaveStaffId}
                  onChange={(e) => setLeaveStaffId(parseInt(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="0">-- Chọn nhân sự nghỉ phép --</option>
                  {staff.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullname} ({emp.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-gray-600 font-semibold mb-1.5">Ngày nghỉ phép</label>
                  <input
                    id="leave-input-date"
                    type="date"
                    value={leaveDate}
                    onChange={(e) => setLeaveDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1.5">Lý do vắng mặt</label>
                <input
                  id="leave-input-reason"
                  type="text"
                  placeholder="Ví dụ: Khám bệnh, lo việc gia đình"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                  required
                />
              </div>

              <button
                id="btn-record-leave-submit"
                type="submit"
                className="w-full py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-xl transition-all border border-rose-100 cursor-pointer"
              >
                Ghi Sổ Ngày Nghỉ
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: STAFF LIST & PAYROLL DYNAMIC CALCULATOR */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* PERSONNEL LIST */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
              <Users className="w-5 h-5 text-emerald-600" />
              Danh Sách Hồ Sơ Nhân Viên
            </h3>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-3">Họ và tên</th>
                    <th className="p-3">SĐT</th>
                    <th className="p-3">Vị trí</th>
                    <th className="p-3 text-right">Mức lương gốc (tháng)</th>
                    <th className="p-3 text-center">Nghỉ phép</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  {staff.map(emp => {
                    const empLeavesCount = leaves.filter(l => l.staff_id === emp.id).length;
                    return (
                      <tr key={emp.id} className="hover:bg-gray-50/30 transition-all">
                        <td className="p-3 font-semibold text-gray-900">{emp.fullname}</td>
                        <td className="p-3 font-mono text-gray-600">{emp.phone}</td>
                        <td className="p-3">{getRoleBadge(emp.role)}</td>
                        <td className="p-3 text-right font-bold text-gray-900">{emp.base_salary.toLocaleString('vi-VN')}đ</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 font-bold rounded-full text-[10px] ${empLeavesCount > 0 ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-gray-50 text-gray-400'}`}>
                            {empLeavesCount} ngày
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PAYROLL CALCULATOR */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-1.5">
              <Calculator className="w-5 h-5 text-emerald-600" />
              Lập Bảng Tính Lương Tháng
            </h3>

            <form onSubmit={handleGeneratePayroll} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end text-xs">
              <div className="sm:col-span-2">
                <label className="block text-gray-600 font-semibold mb-2">Chọn nhân viên tính lương</label>
                <select
                  id="payroll-staff-select"
                  value={payrollStaffId}
                  onChange={(e) => setPayrollStaffId(parseInt(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="0">-- Chọn nhân sự kết toán --</option>
                  {staff.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullname} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-2">Kỳ tính lương (Tháng/Năm)</label>
                <input
                  id="payroll-input-period"
                  type="text"
                  placeholder="Ví dụ: 07/2026"
                  value={monthYear}
                  onChange={(e) => setMonthYear(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-center focus:outline-none font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-2">Khoản khấu trừ (đ)</label>
                <input
                  id="payroll-input-deductions"
                  type="number"
                  step="50000"
                  value={deductions}
                  onChange={(e) => setDeductions(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-right font-bold focus:outline-none text-rose-600"
                />
              </div>

              <div className="sm:col-span-4">
                <button
                  id="btn-calculate-payroll"
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <DollarSign className="w-4 h-4" />
                  Kích Hoạt Tính Toán Lương Phép
                </button>
              </div>
            </form>

            {/* LIVE COMPUTED RESULT */}
            {activePayroll && (
              <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-5 text-xs space-y-3 shadow-inner">
                <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Chi tiết kết toán phiếu lương
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600">
                  <div>
                    <span className="block text-gray-400">Nhân sự:</span>
                    <strong className="text-gray-900 text-sm">{activePayroll.fullname}</strong>
                  </div>
                  <div>
                    <span className="block text-gray-400">Vị trí:</span>
                    <strong className="text-gray-900">{activePayroll.role}</strong>
                  </div>
                  <div>
                    <span className="block text-gray-400">Kỳ kết toán:</span>
                    <strong className="text-gray-900 font-mono">{activePayroll.month_year}</strong>
                  </div>
                  <div>
                    <span className="block text-gray-400">Ngày phép (không lương):</span>
                    <strong className="text-rose-600 font-bold">{activePayroll.leaves_count} ngày vắng</strong>
                  </div>
                </div>

                <div className="border-t border-emerald-100 pt-3 flex flex-col md:flex-row justify-between gap-4 text-[11px] text-gray-700">
                  <p>Chuẩn công cơ bản: **26 ngày công** | Ngày đi làm thực tế: <strong className="text-gray-900 font-mono">{activePayroll.working_days} ngày</strong></p>
                  
                  <div className="space-y-1.5 text-right font-semibold">
                    <p>Lương pro-rate thực hưởng: <span className="text-gray-900 font-bold">{activePayroll.base_salary_total.toLocaleString('vi-VN')}đ</span></p>
                    <p>Giản khấu trừ / Phạt: <span className="text-rose-600 font-bold">-{activePayroll.deductions.toLocaleString('vi-VN')}đ</span></p>
                    <div className="pt-1.5 border-t border-emerald-200/50 text-xs">
                      <p className="text-gray-900">Tổng kết thực lĩnh chuyển khoản:</p>
                      <p className="text-emerald-700 font-extrabold text-base mt-0.5">{activePayroll.final_salary.toLocaleString('vi-VN')}đ</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* HISTORIC COMPUTED PAYROLL LOGS */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 pb-3 border-b border-gray-100">
              <h3 className="font-bold text-sm text-gray-900">Sổ Nhật Ký Kết Toán Lương Trả</h3>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 font-semibold uppercase">
                  <tr>
                    <th className="p-3">Nhân Viên</th>
                    <th className="p-3">Kỳ Lương</th>
                    <th className="p-3 text-center">Ngày Công (Làm/Nghỉ)</th>
                    <th className="p-3 text-right">Lương Pro-rate</th>
                    <th className="p-3 text-right">Khấu Trừ</th>
                    <th className="p-3 text-right">Thực Lĩnh Chuyển</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  {payrollHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-gray-400">
                        Chưa có lịch sử kết toán lương nào trong tháng này.
                      </td>
                    </tr>
                  ) : (
                    payrollHistory.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50/20 transition-all">
                        <td className="p-3">
                          <p className="font-semibold text-gray-900">{p.fullname}</p>
                          <p className="text-[10px] text-gray-400 uppercase font-bold">{p.role}</p>
                        </td>
                        <td className="p-3 font-mono font-bold text-gray-700">{p.month_year}</td>
                        <td className="p-3 text-center font-semibold text-gray-600">
                          {p.working_days} / <span className="text-rose-600">{p.leaves_count}</span>
                        </td>
                        <td className="p-3 text-right font-mono font-medium">{p.base_salary_total.toLocaleString('vi-VN')}đ</td>
                        <td className="p-3 text-right text-rose-600 font-mono">
                          {p.deductions > 0 ? `-${p.deductions.toLocaleString('vi-VN')}đ` : '—'}
                        </td>
                        <td className="p-3 text-right text-emerald-700 font-mono font-extrabold text-sm">
                          {p.final_salary.toLocaleString('vi-VN')}đ
                        </td>
                      </tr>
                    ))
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
