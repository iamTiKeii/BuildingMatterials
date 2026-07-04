export type RoleType = 'ADMIN' | 'ACCOUNTS' | 'WAREHOUSE' | 'DRIVER' | 'SALES';
export type DeliveryStatusType = 'CREATED' | 'LOADED' | 'DELIVERING' | 'DELIVERED';
export type PaymentStatusType = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
export type OrderStatusType = 'PENDING' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
export type TransportAssetType = 'TRUCK' | 'BOAT';
export type AssetStatusType = 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE';
export type PartnerType = 'CUSTOMER' | 'SUPPLIER';

export interface Product {
  id: number;
  sku: string;
  name: string;
  length_cm: number;
  width_cm: number;
  pieces_per_box: number;
  quantity_physical: number;
  quantity_available: number;
  unit_price: number;
  min_stock_alert: number;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  debt_limit: number;
  current_debt: number;
}

export interface Supplier {
  id: number;
  name: string;
  phone: string;
  address: string;
  current_debt: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_id: number;
  total_amount: number;
  discount_amount: number;
  paid_amount: number;
  debt_amount: number;
  payment_status: PaymentStatusType;
  order_status: OrderStatusType;
  created_at: string;
}

export interface OrderItem {
  product_id: number;
  sku: string;
  name: string;
  quantity_boxes: number;
  unit_price: number;
  subtotal: number;
}

export interface Delivery {
  id: number;
  order_id: number;
  transport_asset_id: number;
  leader_driver_id: number;
  crew_member_ids: string; // e.g., "2,3"
  delivery_status: DeliveryStatusType;
  dispatched_at: string;
  completed_at: string;
}

export interface TransportAsset {
  id: number;
  name: string;
  plate: string;
  type: TransportAssetType;
  status: AssetStatusType;
}

export interface Staff {
  id: number;
  fullname: string;
  phone: string;
  role: RoleType;
  base_salary: number;
}

export interface StaffLeave {
  id: number;
  staff_id: number;
  leave_date: string;
  reason: string;
}

export interface Payroll {
  id: number;
  staff_id: number;
  fullname: string;
  role: RoleType;
  month_year: string;
  working_days: number;
  leaves_count: number;
  base_salary_total: number;
  deductions: number;
  final_salary: number;
}

export interface DebtTransaction {
  id: number;
  partner_id: number;
  partner_type: PartnerType;
  change_amount: number;
  transaction_type: 'DEBT_INCREASE' | 'DEBT_DECREASE';
  reference_id: string;
  created_at: string;
}

export interface SystemConfig {
  key: string;
  value: string;
}

// Complex tracking response payload
export interface TrackingData {
  customer: {
    name: string;
    phone: string;
    address: string;
    current_debt?: number;
  };
  order: {
    id: number;
    order_code: string;
    total_amount: number;
    discount_amount: number;
    paid_amount: number;
    debt_amount: number;
    payment_status: PaymentStatusType;
    order_status: OrderStatusType;
    created_at: string;
  };
  items: OrderItem[];
  delivery?: {
    delivery_id: number;
    delivery_status: DeliveryStatusType;
    transport_asset_name: string;
    transport_asset_plate: string;
    driver_name: string;
    driver_phone: string;
    crew_members: string;
    dispatched_at: string;
    completed_at: string;
  };
}

export interface TileCalculationData {
  product_id: number;
  sku: string;
  name: string;
  length_cm: number;
  width_cm: number;
  pieces_per_box: number;
  tile_area_m2: number;
  box_area_m2: number;
  requested_area_m2: number;
  boxes_exact: number;
  boxes_recommended: number;
  wastage_buffer_percent: number;
}

export interface VietQRData {
  order_id: number;
  order_code: string;
  amount_to_pay: number;
  qr_url: string;
  bank_bin: string;
  account_num: string;
  account_name: string;
}
