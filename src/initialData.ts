import { 
  Product, 
  Customer, 
  Supplier, 
  TransportAsset, 
  Staff, 
  Order, 
  OrderItem, 
  Delivery, 
  StaffLeave, 
  Payroll, 
  DebtTransaction, 
  SystemConfig 
} from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    sku: "TL-6060-BG",
    name: "Gạch men bóng kiếng 60x60 Prime",
    length_cm: 60,
    width_cm: 60,
    pieces_per_box: 4,
    quantity_physical: 350,
    quantity_available: 330,
    unit_price: 150000,
    min_stock_alert: 50
  },
  {
    id: 2,
    sku: "TL-8080-SM",
    name: "Gạch ceramic mờ 80x80 Đồng Tâm",
    length_cm: 80,
    width_cm: 80,
    pieces_per_box: 3,
    quantity_physical: 180,
    quantity_available: 180,
    unit_price: 240000,
    min_stock_alert: 40
  },
  {
    id: 3,
    sku: "TL-3060-OP",
    name: "Gạch ốp tường Prime 30x60 trắng vân",
    length_cm: 30,
    width_cm: 60,
    pieces_per_box: 8,
    quantity_physical: 450,
    quantity_available: 433,
    unit_price: 115000,
    min_stock_alert: 100
  },
  {
    id: 4,
    sku: "TL-4040-S",
    name: "Gạch lát sân chống trơn Viglacera 40x40",
    length_cm: 40,
    width_cm: 40,
    pieces_per_box: 6,
    quantity_physical: 45,
    quantity_available: 30, // Trigger low stock!
    unit_price: 95000,
    min_stock_alert: 50
  },
  {
    id: 5,
    sku: "TL-1580-WD",
    name: "Gạch giả gỗ Viglacera cao cấp 15x80",
    length_cm: 15,
    width_cm: 80,
    pieces_per_box: 10,
    quantity_physical: 800,
    quantity_available: 800,
    unit_price: 185000,
    min_stock_alert: 80
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: "Nguyễn Văn An",
    phone: "0901234567",
    address: "123 Đường 3/2, Quận 10, TP.HCM",
    debt_limit: 10000000, // 10 Million VND
    current_debt: 3400000
  },
  {
    id: 2,
    name: "Trần Thị Bình",
    phone: "0987654321",
    address: "Ấp 4, Xã Phong Phú, Bình Chánh, TP.HCM",
    debt_limit: 5000000, // 5 Million VND
    current_debt: 4800000 // Close to limit!
  },
  {
    id: 3,
    name: "Lê Hoàng Hải",
    phone: "0912345678",
    address: "456 Trần Hưng Đạo, Quận 1, TP.HCM",
    debt_limit: 20000000,
    current_debt: 0
  },
  {
    id: 4,
    name: "Phạm Minh Đức",
    phone: "0934567890",
    address: "Khu dân cư Cát Tường, Đức Hòa, Long An",
    debt_limit: 15000000,
    current_debt: 12500000
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 1,
    name: "Nhà máy gạch Prime Đại Lộc",
    phone: "02353888999",
    address: "KCN Đại Lộc, Tỉnh Quảng Nam",
    current_debt: 50000000
  },
  {
    id: 2,
    name: "Nhà phân phối VLXD An Thạnh",
    phone: "02838444555",
    address: "105 Quốc lộ 1A, Bình Tân, TP.HCM",
    current_debt: 12000000
  }
];

export const INITIAL_TRANSPORT_ASSETS: TransportAsset[] = [
  {
    id: 1,
    name: "Xe tải Thaco 2.5 tấn",
    plate: "29C-123.45",
    type: "TRUCK",
    status: "AVAILABLE"
  },
  {
    id: 2,
    name: "Ghe vận chuyển Bình An 15 tấn",
    plate: "LA-0987",
    type: "BOAT",
    status: "AVAILABLE"
  },
  {
    id: 3,
    name: "Xe tải Isuzu 5 tấn",
    plate: "51D-999.99",
    type: "TRUCK",
    status: "MAINTENANCE"
  },
  {
    id: 4,
    name: "Ghe chở gạch miền Tây 8 tấn",
    plate: "TG-5566",
    type: "BOAT",
    status: "ON_TRIP"
  }
];

export const INITIAL_STAFF: Staff[] = [
  {
    id: 1,
    fullname: "Phạm Minh Hoàng",
    phone: "0911111111",
    role: "DRIVER",
    base_salary: 8000000
  },
  {
    id: 2,
    fullname: "Lê Văn Đức",
    phone: "0922222222",
    role: "WAREHOUSE",
    base_salary: 7500000
  },
  {
    id: 3,
    fullname: "Nguyễn Thị Mai",
    phone: "0933333333",
    role: "ACCOUNTS",
    base_salary: 9000000
  },
  {
    id: 4,
    fullname: "Trần Quốc Bảo",
    phone: "0944444444",
    role: "SALES",
    base_salary: 8500000
  },
  {
    id: 5,
    fullname: "Lê Hoàng Quân",
    phone: "0955555555",
    role: "DRIVER",
    base_salary: 8000000
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 1,
    order_code: "ORD-12345",
    customer_id: 1,
    total_amount: 4955000,
    discount_amount: 100000,
    paid_amount: 1500000,
    debt_amount: 3355000,
    payment_status: "PARTIALLY_PAID",
    order_status: "SHIPPING",
    created_at: "2026-07-02T10:15:00.000Z"
  },
  {
    id: 2,
    order_code: "ORD-65432",
    customer_id: 2,
    total_amount: 4800000,
    discount_amount: 0,
    paid_amount: 0,
    debt_amount: 4800000,
    payment_status: "UNPAID",
    order_status: "PENDING",
    created_at: "2026-07-03T14:30:00.000Z"
  },
  {
    id: 3,
    order_code: "ORD-99887",
    customer_id: 4,
    total_amount: 12500000,
    discount_amount: 200000,
    paid_amount: 12300000,
    debt_amount: 0,
    payment_status: "PAID",
    order_status: "DELIVERED",
    created_at: "2026-07-01T08:45:00.000Z"
  }
];

export const INITIAL_ORDER_ITEMS: Record<number, OrderItem[]> = {
  1: [
    {
      product_id: 1,
      sku: "TL-6060-BG",
      name: "Gạch men bóng kiếng 60x60 Prime",
      quantity_boxes: 20,
      unit_price: 150000,
      subtotal: 3000000
    },
    {
      product_id: 3,
      sku: "TL-3060-OP",
      name: "Gạch ốp tường Prime 30x60 trắng vân",
      quantity_boxes: 17,
      unit_price: 115000,
      subtotal: 1955000
    }
  ],
  2: [
    {
      product_id: 2,
      sku: "TL-8080-SM",
      name: "Gạch ceramic mờ 80x80 Đồng Tâm",
      quantity_boxes: 20,
      unit_price: 240000,
      subtotal: 4800000
    }
  ],
  3: [
    {
      product_id: 5,
      sku: "TL-1580-WD",
      name: "Gạch giả gỗ Viglacera cao cấp 15x80",
      quantity_boxes: 67,
      unit_price: 185000,
      subtotal: 12395000
    },
    {
      product_id: 4,
      sku: "TL-4040-S",
      name: "Gạch lát sân chống trơn Viglacera 40x40",
      quantity_boxes: 1,
      unit_price: 95000,
      subtotal: 95000
    }
  ]
};

export const INITIAL_DELIVERIES: Delivery[] = [
  {
    id: 1,
    order_id: 1,
    transport_asset_id: 1, // Xe tải Thaco
    leader_driver_id: 1, // Phạm Minh Hoàng
    crew_member_ids: "2", // Lê Văn Đức
    delivery_status: "DELIVERING",
    dispatched_at: "2026-07-02T11:00:00.000Z",
    completed_at: ""
  },
  {
    id: 2,
    order_id: 3,
    transport_asset_id: 2, // Ghe vận chuyển
    leader_driver_id: 5, // Lê Hoàng Quân
    crew_member_ids: "2", // Lê Văn Đức
    delivery_status: "DELIVERED",
    dispatched_at: "2026-07-01T09:15:00.000Z",
    completed_at: "2026-07-01T15:30:00.000Z"
  }
];

export const INITIAL_STAFF_LEAVES: StaffLeave[] = [
  {
    id: 1,
    staff_id: 1,
    leave_date: "2026-07-10",
    reason: "Khám bệnh định kỳ"
  },
  {
    id: 2,
    staff_id: 1,
    leave_date: "2026-07-11",
    reason: "Việc gia đình ở quê"
  }
];

export const INITIAL_PAYROLL: Payroll[] = [];

export const INITIAL_DEBT_TRANSACTIONS: DebtTransaction[] = [
  {
    id: 1,
    partner_id: 1,
    partner_type: "CUSTOMER",
    change_amount: 3400000,
    transaction_type: "DEBT_INCREASE",
    reference_id: "ORD-12345",
    created_at: "2026-07-02T10:15:00.000Z"
  },
  {
    id: 2,
    partner_id: 2,
    partner_type: "CUSTOMER",
    change_amount: 4800000,
    transaction_type: "DEBT_INCREASE",
    reference_id: "ORD-65432",
    created_at: "2026-07-03T14:30:00.000Z"
  }
];

export const INITIAL_CONFIGS: SystemConfig[] = [
  { key: "bank_bin", value: "970436" }, // Vietcombank
  { key: "account_num", value: "1018889999" },
  { key: "account_name", value: "CONG TY VLXD BINH AN" },
  { key: "wastage_buffer_percent", value: "10" }
];
