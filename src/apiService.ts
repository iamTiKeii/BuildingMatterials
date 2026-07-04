import { 
  Product, 
  Customer, 
  Supplier, 
  Order, 
  OrderItem, 
  Delivery, 
  TransportAsset, 
  Staff, 
  StaffLeave, 
  Payroll, 
  DebtTransaction, 
  SystemConfig,
  TrackingData,
  TileCalculationData,
  VietQRData,
  PartnerType
} from './types';

import {
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSPORT_ASSETS,
  INITIAL_STAFF,
  INITIAL_ORDERS,
  INITIAL_ORDER_ITEMS,
  INITIAL_DELIVERIES,
  INITIAL_STAFF_LEAVES,
  INITIAL_PAYROLL,
  INITIAL_DEBT_TRANSACTIONS,
  INITIAL_CONFIGS
} from './initialData';

// Storage keys for our local database simulation
const STORAGE_KEYS = {
  PRODUCTS: 'erp_products',
  CUSTOMERS: 'erp_customers',
  SUPPLIERS: 'erp_suppliers',
  TRANSPORT_ASSETS: 'erp_transport_assets',
  STAFF: 'erp_staff',
  ORDERS: 'erp_orders',
  ORDER_ITEMS: 'erp_order_items',
  DELIVERIES: 'erp_deliveries',
  STAFF_LEAVES: 'erp_staff_leaves',
  PAYROLL: 'erp_payroll',
  DEBT_TRANSACTIONS: 'erp_debt_transactions',
  CONFIGS: 'erp_configs',
  GAS_URL: 'erp_gas_url'
};

// Helper to initialize local storage with default data if empty
export function initializeLocalStorageDB() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(INITIAL_SUPPLIERS));
    localStorage.setItem(STORAGE_KEYS.TRANSPORT_ASSETS, JSON.stringify(INITIAL_TRANSPORT_ASSETS));
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(INITIAL_STAFF));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem(STORAGE_KEYS.ORDER_ITEMS, JSON.stringify(INITIAL_ORDER_ITEMS));
    localStorage.setItem(STORAGE_KEYS.DELIVERIES, JSON.stringify(INITIAL_DELIVERIES));
    localStorage.setItem(STORAGE_KEYS.STAFF_LEAVES, JSON.stringify(INITIAL_STAFF_LEAVES));
    localStorage.setItem(STORAGE_KEYS.PAYROLL, JSON.stringify(INITIAL_PAYROLL));
    localStorage.setItem(STORAGE_KEYS.DEBT_TRANSACTIONS, JSON.stringify(INITIAL_DEBT_TRANSACTIONS));
    localStorage.setItem(STORAGE_KEYS.CONFIGS, JSON.stringify(INITIAL_CONFIGS));
  }
}

// Get the Google Apps Script Web App URL from localStorage or process.env
export function getGASUrl(): string {
  const customUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL);
  if (customUrl) return customUrl.trim();
  
  // Check vite env
  const envUrl = (import.meta as any).env?.VITE_API_URL || (import.meta as any).env?.VITE_APPS_SCRIPT_URL;
  if (envUrl) return envUrl.trim();

  return '';
}

export function saveGASUrl(url: string) {
  if (url) {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, url.trim());
  } else {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
  }
}

// Check if we are currently connected to a real backend
export function isUsingRealBackend(): boolean {
  return getGASUrl().length > 0;
}

// Low-level request handlers following Google Apps Script requirements
async function callGAS_GET<T>(action: string, params: Record<string, string | number> = {}): Promise<{ success: boolean; data?: T; error?: string }> {
  const baseUrl = getGASUrl();
  const queryParams = new URLSearchParams();
  queryParams.append('action', action);
  Object.entries(params).forEach(([key, value]) => {
    queryParams.append(key, String(value));
  });

  const finalUrl = `${baseUrl}?${queryParams.toString()}`;
  try {
    const response = await fetch(finalUrl, {
      method: 'GET',
      redirect: 'follow',
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    return result;
  } catch (err: any) {
    console.error(`GAS GET [${action}] failed:`, err);
    return { success: false, error: err.message || 'Lỗi kết nối API Google Apps Script.' };
  }
}

async function callGAS_POST<T>(action: string, body: Record<string, any> = {}): Promise<{ success: boolean; data?: T; error?: string }> {
  const baseUrl = getGASUrl();
  const payload = {
    action,
    ...body
  };

  try {
    // Content-Type MUST be text/plain or empty to prevent CORS OPTIONS preflight block
    const response = await fetch(baseUrl, {
      method: 'POST',
      redirect: 'follow',
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    return result;
  } catch (err: any) {
    console.error(`GAS POST [${action}] failed:`, err);
    return { success: false, error: err.message || 'Lỗi kết nối API Google Apps Script.' };
  }
}

// --- LOCAL PERSISTENCE HELPERS ---
function getLocal<T>(key: string): T {
  initializeLocalStorageDB();
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function setLocal<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ==========================================
// PUBLIC API INTERFACE & SIMULATOR
// ==========================================

export const apiService = {
  
  // --- PRODUCTS ---
  getProducts: async (): Promise<Product[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Product[]>('get_products');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch products');
    }
    return getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
  },

  addProduct: async (productData: Omit<Product, 'id' | 'quantity_physical' | 'quantity_available'> & { quantity_physical: number }): Promise<Product> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Product>('add_product', productData);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot add product');
    }
    const products = getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const newProduct: Product = {
      ...productData,
      id: newId,
      quantity_available: productData.quantity_physical // Initially physical and available are identical
    };
    products.push(newProduct);
    setLocal(STORAGE_KEYS.PRODUCTS, products);
    return newProduct;
  },

  updateProductStock: async (productId: number, quantityPhysical: number, quantityAvailable: number): Promise<Product> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Product>('update_product_stock', { productId, quantity_physical: quantityPhysical, quantity_available: quantityAvailable });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot update stock');
    }
    const products = getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
    const index = products.findIndex(p => p.id === productId);
    if (index === -1) throw new Error('Không tìm thấy sản phẩm');
    
    products[index].quantity_physical = quantityPhysical;
    products[index].quantity_available = quantityAvailable;
    setLocal(STORAGE_KEYS.PRODUCTS, products);
    return products[index];
  },

  // --- CUSTOMERS ---
  getCustomers: async (): Promise<Customer[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Customer[]>('get_customers');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch customers');
    }
    return getLocal<Customer[]>(STORAGE_KEYS.CUSTOMERS);
  },

  addCustomer: async (customerData: Omit<Customer, 'id' | 'current_debt'>): Promise<Customer> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Customer>('add_customer', customerData);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot add customer');
    }
    const customers = getLocal<Customer[]>(STORAGE_KEYS.CUSTOMERS);
    const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
    const newCustomer: Customer = {
      ...customerData,
      id: newId,
      current_debt: 0
    };
    customers.push(newCustomer);
    setLocal(STORAGE_KEYS.CUSTOMERS, customers);
    return newCustomer;
  },

  // --- SUPPLIERS ---
  getSuppliers: async (): Promise<Supplier[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Supplier[]>('get_suppliers');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch suppliers');
    }
    return getLocal<Supplier[]>(STORAGE_KEYS.SUPPLIERS);
  },

  addSupplier: async (supplierData: Omit<Supplier, 'id' | 'current_debt'>): Promise<Supplier> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Supplier>('add_supplier', supplierData);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot add supplier');
    }
    const suppliers = getLocal<Supplier[]>(STORAGE_KEYS.SUPPLIERS);
    const newId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
    const newSupplier: Supplier = {
      ...supplierData,
      id: newId,
      current_debt: 0
    };
    suppliers.push(newSupplier);
    setLocal(STORAGE_KEYS.SUPPLIERS, suppliers);
    return newSupplier;
  },

  // --- ORDERS ---
  getOrders: async (): Promise<Order[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Order[]>('get_orders');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch orders');
    }
    return getLocal<Order[]>(STORAGE_KEYS.ORDERS);
  },

  createOrder: async (orderPayload: { customer_id: number; discount_amount: number; paid_amount: number; items: { product_id: number; quantity_boxes: number; unit_price: number }[] }): Promise<{ order: Order; items: OrderItem[] }> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<{ order: Order; items: OrderItem[] }>('create_order', orderPayload);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot create order');
    }

    // SIMULATED TRANSACTION LOGIC:
    const products = getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
    const customers = getLocal<Customer[]>(STORAGE_KEYS.CUSTOMERS);
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);
    const orderItemsMap = getLocal<Record<number, OrderItem[]>>(STORAGE_KEYS.ORDER_ITEMS);
    const debtTransactions = getLocal<DebtTransaction[]>(STORAGE_KEYS.DEBT_TRANSACTIONS);

    // 1. Find Customer
    const customer = customers.find(c => c.id === orderPayload.customer_id);
    if (!customer) throw new Error('Không tìm thấy khách hàng.');

    // 2. Validate Inventory Stock & Prepare items
    const processedItems: OrderItem[] = [];
    let orderTotal = 0;

    for (const item of orderPayload.items) {
      const product = products.find(p => p.id === item.product_id);
      if (!product) throw new Error(`Không tìm thấy sản phẩm có ID: ${item.product_id}`);

      if (product.quantity_available < item.quantity_boxes) {
        throw new Error(`Không đủ hàng tồn kho khả dụng: ${product.name} (${product.sku}): yêu cầu ${item.quantity_boxes} hộp nhưng chỉ còn ${product.quantity_available} hộp khả dụng.`);
      }

      const itemSubtotal = item.quantity_boxes * item.unit_price;
      orderTotal += itemSubtotal;

      processedItems.push({
        product_id: product.id,
        sku: product.sku,
        name: product.name,
        quantity_boxes: item.quantity_boxes,
        unit_price: item.unit_price,
        subtotal: itemSubtotal
      });
    }

    // Calculate total net and debt
    const netTotal = orderTotal - orderPayload.discount_amount;
    const debtIncurred = Math.max(0, netTotal - orderPayload.paid_amount);

    // 3. Strict Debt Limit Check
    if (debtIncurred > 0) {
      const projectedDebt = customer.current_debt + debtIncurred;
      if (projectedDebt > customer.debt_limit) {
        throw new Error(`Yêu cầu bị từ chối: Vượt quá hạn mức nợ cho phép. Hạn mức hiện tại: ${customer.debt_limit.toLocaleString('vi-VN')}đ, nợ hiện tại: ${customer.current_debt.toLocaleString('vi-VN')}đ, phát sinh thêm: ${debtIncurred.toLocaleString('vi-VN')}đ (Dự kiến tổng nợ: ${projectedDebt.toLocaleString('vi-VN')}đ)`);
      }
    }

    // 4. Update Stock Levels (Reserve Available Stock immediately)
    for (const item of orderPayload.items) {
      const product = products.find(p => p.id === item.product_id)!;
      product.quantity_available -= item.quantity_boxes;
    }

    // 5. Update Customer Debt
    customer.current_debt += debtIncurred;

    // 6. Create Order record
    const newOrderId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1;
    const orderCode = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    
    let paymentStatus: Order['payment_status'] = 'UNPAID';
    if (orderPayload.paid_amount >= netTotal) {
      paymentStatus = 'PAID';
    } else if (orderPayload.paid_amount > 0) {
      paymentStatus = 'PARTIALLY_PAID';
    }

    const newOrder: Order = {
      id: newOrderId,
      order_code: orderCode,
      customer_id: orderPayload.customer_id,
      total_amount: netTotal,
      discount_amount: orderPayload.discount_amount,
      paid_amount: orderPayload.paid_amount,
      debt_amount: debtIncurred,
      payment_status: paymentStatus,
      order_status: 'PENDING',
      created_at: new Date().toISOString()
    };

    // 7. Record Debt Transaction if needed
    if (debtIncurred > 0) {
      const newTxId = debtTransactions.length > 0 ? Math.max(...debtTransactions.map(t => t.id)) + 1 : 1;
      debtTransactions.push({
        id: newTxId,
        partner_id: customer.id,
        partner_type: 'CUSTOMER',
        change_amount: debtIncurred,
        transaction_type: 'DEBT_INCREASE',
        reference_id: orderCode,
        created_at: new Date().toISOString()
      });
    }

    orders.push(newOrder);
    orderItemsMap[newOrderId] = processedItems;

    // Save all updated sets back to local storage
    setLocal(STORAGE_KEYS.PRODUCTS, products);
    setLocal(STORAGE_KEYS.CUSTOMERS, customers);
    setLocal(STORAGE_KEYS.ORDERS, orders);
    setLocal(STORAGE_KEYS.ORDER_ITEMS, orderItemsMap);
    setLocal(STORAGE_KEYS.DEBT_TRANSACTIONS, debtTransactions);

    return {
      order: newOrder,
      items: processedItems
    };
  },

  getOrderItems: async (orderId: number): Promise<OrderItem[]> => {
    // There is no specific standalone API for get_order_items, but track_order or get_orders returns them,
    // or we fetch them from local storage
    if (isUsingRealBackend()) {
      // In the real GAS Web App, get_orders returns orders. Some Apps Script implementations bundle items in track_order.
      // If we need to fetch specific order's items, we can use track_order by finding the order details first
      const orders = await apiService.getOrders();
      const order = orders.find(o => o.id === orderId);
      const customers = await apiService.getCustomers();
      const customer = customers.find(c => c.id === order?.customer_id);
      if (order && customer) {
        const trackRes = await callGAS_GET<TrackingData>('track_order', { phone: customer.phone, orderCode: order.order_code });
        if (trackRes.success && trackRes.data) {
          return trackRes.data.items;
        }
      }
      return [];
    }
    const orderItemsMap = getLocal<Record<number, OrderItem[]>>(STORAGE_KEYS.ORDER_ITEMS);
    return orderItemsMap[orderId] || [];
  },

  // --- LOGISTICS & DELIVERIES ---
  getDeliveries: async (): Promise<Delivery[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Delivery[]>('get_deliveries');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch deliveries');
    }
    return getLocal<Delivery[]>(STORAGE_KEYS.DELIVERIES);
  },

  getTransportAssets: async (): Promise<TransportAsset[]> => {
    if (isUsingRealBackend()) {
      // get_deliveries or get_config usually has vehicle lists. In local simulator we have a dedicated table.
      // If real backend, we can query general config or fetch the list from deliveries/fleet endpoint if GAS has one
      const res = await callGAS_GET<TransportAsset[]>('get_transport_assets');
      if (res.success && res.data) return res.data;
      
      // Fallback
      return getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);
    }
    return getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);
  },

  addTransportAsset: async (assetData: Omit<TransportAsset, 'id' | 'status'>): Promise<TransportAsset> => {
    // Simulator side creation
    const assets = getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);
    const newId = assets.length > 0 ? Math.max(...assets.map(a => a.id)) + 1 : 1;
    const newAsset: TransportAsset = {
      ...assetData,
      id: newId,
      status: 'AVAILABLE'
    };
    assets.push(newAsset);
    setLocal(STORAGE_KEYS.TRANSPORT_ASSETS, assets);
    return newAsset;
  },

  dispatchDelivery: async (dispatchPayload: { order_id: number; transport_asset_id: number; leader_driver_id: number; crew_member_ids: number[] }): Promise<Delivery> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Delivery>('dispatch_delivery', dispatchPayload);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot dispatch delivery');
    }

    // SIMULATED DISPATCH LOGIC
    const deliveries = getLocal<Delivery[]>(STORAGE_KEYS.DELIVERIES);
    const transportAssets = getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);

    // 1. Verify and update asset status to BUSY/ON_TRIP
    const assetIndex = transportAssets.findIndex(a => a.id === dispatchPayload.transport_asset_id);
    if (assetIndex === -1) throw new Error('Không tìm thấy phương tiện.');
    if (transportAssets[assetIndex].status !== 'AVAILABLE') {
      throw new Error(`Phương tiện ${transportAssets[assetIndex].name} không sẵn sàng (Trạng thái hiện tại: ${transportAssets[assetIndex].status}).`);
    }
    transportAssets[assetIndex].status = 'ON_TRIP';

    // 2. Update Order Status to SHIPPING
    const orderIndex = orders.findIndex(o => o.id === dispatchPayload.order_id);
    if (orderIndex === -1) throw new Error('Không tìm thấy đơn hàng.');
    orders[orderIndex].order_status = 'SHIPPING';

    // 3. Create Delivery Dispatch record
    const newDeliveryId = deliveries.length > 0 ? Math.max(...deliveries.map(d => d.id)) + 1 : 1;
    const newDelivery: Delivery = {
      id: newDeliveryId,
      order_id: dispatchPayload.order_id,
      transport_asset_id: dispatchPayload.transport_asset_id,
      leader_driver_id: dispatchPayload.leader_driver_id,
      crew_member_ids: dispatchPayload.crew_member_ids.join(','),
      delivery_status: 'CREATED',
      dispatched_at: new Date().toISOString(),
      completed_at: ''
    };

    deliveries.push(newDelivery);

    setLocal(STORAGE_KEYS.DELIVERIES, deliveries);
    setLocal(STORAGE_KEYS.TRANSPORT_ASSETS, transportAssets);
    setLocal(STORAGE_KEYS.ORDERS, orders);

    return newDelivery;
  },

  updateDeliveryStatus: async (deliveryId: number, deliveryStatus: 'CREATED' | 'LOADED' | 'DELIVERING' | 'DELIVERED'): Promise<Delivery> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Delivery>('update_delivery_status', { delivery_id: deliveryId, delivery_status: deliveryStatus });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot update delivery status');
    }

    // SIMULATED TRANSITION LOGIC
    const deliveries = getLocal<Delivery[]>(STORAGE_KEYS.DELIVERIES);
    const transportAssets = getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);
    const products = getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
    const orderItemsMap = getLocal<Record<number, OrderItem[]>>(STORAGE_KEYS.ORDER_ITEMS);

    const deliveryIndex = deliveries.findIndex(d => d.id === deliveryId);
    if (deliveryIndex === -1) throw new Error('Không tìm thấy bản ghi giao hàng.');

    const delivery = deliveries[deliveryIndex];
    delivery.delivery_status = deliveryStatus;

    if (deliveryStatus === 'DELIVERED') {
      delivery.completed_at = new Date().toISOString();

      // 1. Release Vehicle Asset to AVAILABLE
      const assetIndex = transportAssets.findIndex(a => a.id === delivery.transport_asset_id);
      if (assetIndex !== -1) {
        transportAssets[assetIndex].status = 'AVAILABLE';
      }

      // 2. Set Order status to DELIVERED
      const orderIndex = orders.findIndex(o => o.id === delivery.order_id);
      if (orderIndex !== -1) {
        orders[orderIndex].order_status = 'DELIVERED';
      }

      // 3. Deduct actual inventory stock levels!
      const items = orderItemsMap[delivery.order_id] || [];
      for (const item of items) {
        const productIndex = products.findIndex(p => p.id === item.product_id);
        if (productIndex !== -1) {
          products[productIndex].quantity_physical = Math.max(0, products[productIndex].quantity_physical - item.quantity_boxes);
        }
      }
    }

    setLocal(STORAGE_KEYS.DELIVERIES, deliveries);
    setLocal(STORAGE_KEYS.TRANSPORT_ASSETS, transportAssets);
    setLocal(STORAGE_KEYS.ORDERS, orders);
    setLocal(STORAGE_KEYS.PRODUCTS, products);

    return delivery;
  },

  // --- PUBLIC TRACKING ---
  trackOrder: async (phone: string, orderCode: string): Promise<TrackingData> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<TrackingData>('track_order', { phone, orderCode });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Không tìm thấy đơn hàng hoặc số điện thoại không khớp.');
    }

    // SIMULATED TRACKING LOOKUP
    const customers = getLocal<Customer[]>(STORAGE_KEYS.CUSTOMERS);
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);
    const orderItemsMap = getLocal<Record<number, OrderItem[]>>(STORAGE_KEYS.ORDER_ITEMS);
    const deliveries = getLocal<Delivery[]>(STORAGE_KEYS.DELIVERIES);
    const staff = getLocal<Staff[]>(STORAGE_KEYS.STAFF);
    const assets = getLocal<TransportAsset[]>(STORAGE_KEYS.TRANSPORT_ASSETS);

    // Filter customer by phone
    const customer = customers.find(c => c.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, ''));
    if (!customer) throw new Error('Không tìm thấy thông tin khách hàng phù hợp.');

    // Find order
    const order = orders.find(o => o.order_code.toUpperCase() === orderCode.toUpperCase().trim() && o.customer_id === customer.id);
    if (!order) throw new Error('Không tìm thấy mã đơn hàng phù hợp với khách hàng này.');

    const items = orderItemsMap[order.id] || [];

    // Find delivery if dispatched
    const delivery = deliveries.find(d => d.order_id === order.id);
    
    let deliveryInfo: TrackingData['delivery'] = undefined;
    if (delivery) {
      const driver = staff.find(s => s.id === delivery.leader_driver_id);
      const asset = assets.find(a => a.id === delivery.transport_asset_id);
      
      // Map helper names for helper crew members
      const helperIds = delivery.crew_member_ids ? delivery.crew_member_ids.split(',').map(id => parseInt(id)) : [];
      const helpers = staff.filter(s => helperIds.includes(s.id)).map(s => s.fullname).join(', ');

      deliveryInfo = {
        delivery_id: delivery.id,
        delivery_status: delivery.delivery_status,
        transport_asset_name: asset ? asset.name : 'Phương tiện giao hàng',
        transport_asset_plate: asset ? asset.plate : 'N/A',
        driver_name: driver ? driver.fullname : 'Tài xế chính',
        driver_phone: driver ? driver.phone : 'N/A',
        crew_members: helpers,
        dispatched_at: delivery.dispatched_at,
        completed_at: delivery.completed_at
      };
    }

    return {
      customer: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        current_debt: customer.current_debt
      },
      order: {
        id: order.id,
        order_code: order.order_code,
        total_amount: order.total_amount,
        discount_amount: order.discount_amount,
        paid_amount: order.paid_amount,
        debt_amount: order.debt_amount,
        payment_status: order.payment_status,
        order_status: order.order_status,
        created_at: order.created_at
      },
      items,
      delivery: deliveryInfo
    };
  },

  // --- TILE-TO-BOX CALCULATOR ---
  calculateTileBoxes: async (productId: number, areaM2: number): Promise<TileCalculationData> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<TileCalculationData>('calculate_tile_boxes', { productId, areaM2 });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot run calculation');
    }

    // SIMULATED CALCULATION
    const products = getLocal<Product[]>(STORAGE_KEYS.PRODUCTS);
    const product = products.find(p => p.id === productId);
    if (!product) throw new Error('Không tìm thấy sản phẩm gạch.');

    const tileAreaM2 = (product.length_cm / 100) * (product.width_cm / 100);
    const boxAreaM2 = tileAreaM2 * product.pieces_per_box;
    
    // Exact division
    const boxesExact = areaM2 / boxAreaM2;
    // Applied 10% wastage buffer and rounded UP
    const boxesRecommended = Math.ceil(boxesExact * 1.1);

    return {
      product_id: product.id,
      sku: product.sku,
      name: product.name,
      length_cm: product.length_cm,
      width_cm: product.width_cm,
      pieces_per_box: product.pieces_per_box,
      tile_area_m2: parseFloat(tileAreaM2.toFixed(4)),
      box_area_m2: parseFloat(boxAreaM2.toFixed(4)),
      requested_area_m2: areaM2,
      boxes_exact: parseFloat(boxesExact.toFixed(2)),
      boxes_recommended: boxesRecommended,
      wastage_buffer_percent: 10
    };
  },

  // --- VIETQR CODE ---
  getVietQR: async (orderId: number): Promise<VietQRData> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<VietQRData>('get_vietqr', { orderId });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch VietQR details');
    }

    // SIMULATED VIETQR DYNAMIC GENERATION
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);
    const configs = getLocal<SystemConfig[]>(STORAGE_KEYS.CONFIGS);
    
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Không tìm thấy đơn hàng.');

    const bankBin = configs.find(c => c.key === 'bank_bin')?.value || '970436';
    const accountNum = configs.find(c => c.key === 'account_num')?.value || '1018889999';
    const accountName = configs.find(c => c.key === 'account_name')?.value || 'CONG TY VLXD BINH AN';

    const cleanAccountName = encodeURIComponent(accountName);
    const qrUrl = `https://img.vietqr.io/image/${bankBin}-${accountNum}-compact2.png?amount=${order.debt_amount}&addInfo=${encodeURIComponent('PAY ORD ' + order.order_code)}&accountName=${cleanAccountName}`;

    return {
      order_id: order.id,
      order_code: order.order_code,
      amount_to_pay: order.debt_amount,
      qr_url: qrUrl,
      bank_bin: bankBin,
      account_num: accountNum,
      account_name: accountName
    };
  },

  // --- HR & STAFF ---
  getStaff: async (): Promise<Staff[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Staff[]>('get_staff');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch staff list');
    }
    return getLocal<Staff[]>(STORAGE_KEYS.STAFF);
  },

  addStaff: async (staffData: Omit<Staff, 'id'>): Promise<Staff> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Staff>('add_staff', staffData);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot add employee');
    }
    const staffs = getLocal<Staff[]>(STORAGE_KEYS.STAFF);
    const newId = staffs.length > 0 ? Math.max(...staffs.map(s => s.id)) + 1 : 1;
    const newEmployee: Staff = {
      ...staffData,
      id: newId
    };
    staffs.push(newEmployee);
    setLocal(STORAGE_KEYS.STAFF, staffs);
    return newEmployee;
  },

  recordLeave: async (leaveData: { staff_id: number; leave_date: string; reason: string }): Promise<StaffLeave> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<StaffLeave>('record_leave', leaveData);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot record staff leave');
    }
    const leaves = getLocal<StaffLeave[]>(STORAGE_KEYS.STAFF_LEAVES);
    const newId = leaves.length > 0 ? Math.max(...leaves.map(l => l.id)) + 1 : 1;
    const newLeave: StaffLeave = {
      ...leaveData,
      id: newId
    };
    leaves.push(newLeave);
    setLocal(STORAGE_KEYS.STAFF_LEAVES, leaves);
    return newLeave;
  },

  getLeaves: async (): Promise<StaffLeave[]> => {
    // Simulator side leaves fetch
    return getLocal<StaffLeave[]>(STORAGE_KEYS.STAFF_LEAVES);
  },

  calculatePayroll: async (staffId: number, monthYear: string, deductions: number): Promise<Payroll> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<Payroll>('calculate_payroll', { staff_id: staffId, month_year: monthYear, deductions });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot generate payroll');
    }

    // SIMULATED PAYROLL LOGIC
    const staffList = getLocal<Staff[]>(STORAGE_KEYS.STAFF);
    const leaves = getLocal<StaffLeave[]>(STORAGE_KEYS.STAFF_LEAVES);
    const payrollHistory = getLocal<Payroll[]>(STORAGE_KEYS.PAYROLL);

    const employee = staffList.find(s => s.id === staffId);
    if (!employee) throw new Error('Không tìm thấy nhân viên.');

    // Count leaves during the month/year
    // Standard format from date string: YYYY-MM-DD
    // Selected format: MM/YYYY or MM-YYYY
    const [targetMonth, targetYear] = monthYear.includes('/') ? monthYear.split('/') : monthYear.split('-');
    const employeeLeaves = leaves.filter(l => {
      if (l.staff_id !== staffId) return false;
      const leaveDate = new Date(l.leave_date);
      const leaveM = String(leaveDate.getMonth() + 1).padStart(2, '0');
      const leaveY = String(leaveDate.getFullYear());
      return leaveM === targetMonth && leaveY === targetYear;
    });

    const leavesCount = employeeLeaves.length;
    // Standard working days is 26
    const workingDays = Math.max(0, 26 - leavesCount);
    // Base salary pro-rated over 26 working days
    const baseSalaryTotal = Math.round((employee.base_salary / 26) * workingDays);
    const finalSalary = Math.max(0, baseSalaryTotal - deductions);

    const newPayrollId = payrollHistory.length > 0 ? Math.max(...payrollHistory.map(p => p.id)) + 1 : 1;
    const computedPayroll: Payroll = {
      id: newPayrollId,
      staff_id: staffId,
      fullname: employee.fullname,
      role: employee.role,
      month_year: monthYear,
      working_days: workingDays,
      leaves_count: leavesCount,
      base_salary_total: baseSalaryTotal,
      deductions,
      final_salary: finalSalary
    };

    // Save calculation history in simulator
    // Overwrite if entry for employee + monthYear already exists
    const existingIndex = payrollHistory.findIndex(p => p.staff_id === staffId && p.month_year === monthYear);
    if (existingIndex !== -1) {
      payrollHistory[existingIndex] = computedPayroll;
    } else {
      payrollHistory.push(computedPayroll);
    }
    
    setLocal(STORAGE_KEYS.PAYROLL, payrollHistory);
    return computedPayroll;
  },

  getPayrollHistory: async (): Promise<Payroll[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<Payroll[]>('get_payroll');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch payroll history');
    }
    return getLocal<Payroll[]>(STORAGE_KEYS.PAYROLL);
  },

  // --- DEBT RECOVERY / PAYBACK ---
  receiveDebtPayment: async (paymentPayload: { partner_type: PartnerType; partner_id: number; amount: number; reference_id: string }): Promise<{ partner_id: number; partner_type: PartnerType; previous_debt: number; current_debt: number; transaction: DebtTransaction }> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<{ partner_id: number; partner_type: PartnerType; previous_debt: number; current_debt: number; transaction: DebtTransaction }>('receive_debt_payment', paymentPayload);
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot post debt payment');
    }

    // SIMULATED DEBT DECREASE LOGIC
    const customers = getLocal<Customer[]>(STORAGE_KEYS.CUSTOMERS);
    const suppliers = getLocal<Supplier[]>(STORAGE_KEYS.SUPPLIERS);
    const debtTransactions = getLocal<DebtTransaction[]>(STORAGE_KEYS.DEBT_TRANSACTIONS);

    let previousDebt = 0;
    let currentDebt = 0;

    if (paymentPayload.partner_type === 'CUSTOMER') {
      const cIndex = customers.findIndex(c => c.id === paymentPayload.partner_id);
      if (cIndex === -1) throw new Error('Không tìm thấy khách hàng.');
      previousDebt = customers[cIndex].current_debt;
      customers[cIndex].current_debt = Math.max(0, previousDebt - paymentPayload.amount);
      currentDebt = customers[cIndex].current_debt;
    } else {
      const sIndex = suppliers.findIndex(s => s.id === paymentPayload.partner_id);
      if (sIndex === -1) throw new Error('Không tìm thấy nhà cung cấp.');
      previousDebt = suppliers[sIndex].current_debt;
      suppliers[sIndex].current_debt = Math.max(0, previousDebt - paymentPayload.amount);
      currentDebt = suppliers[sIndex].current_debt;
    }

    // Save debt transaction
    const newTxId = debtTransactions.length > 0 ? Math.max(...debtTransactions.map(t => t.id)) + 1 : 1;
    const newTx: DebtTransaction = {
      id: newTxId,
      partner_id: paymentPayload.partner_id,
      partner_type: paymentPayload.partner_type,
      change_amount: -paymentPayload.amount, // negative represents deduction
      transaction_type: 'DEBT_DECREASE',
      reference_id: paymentPayload.reference_id,
      created_at: new Date().toISOString()
    };
    debtTransactions.push(newTx);

    setLocal(STORAGE_KEYS.CUSTOMERS, customers);
    setLocal(STORAGE_KEYS.SUPPLIERS, suppliers);
    setLocal(STORAGE_KEYS.DEBT_TRANSACTIONS, debtTransactions);

    return {
      partner_id: paymentPayload.partner_id,
      partner_type: paymentPayload.partner_type,
      previous_debt: previousDebt,
      current_debt: currentDebt,
      transaction: newTx
    };
  },

  getDebtTransactions: async (): Promise<DebtTransaction[]> => {
    return getLocal<DebtTransaction[]>(STORAGE_KEYS.DEBT_TRANSACTIONS);
  },

  // --- E-INVOICE GENERATION ---
  issueEInvoice: async (orderId: number, provider: string): Promise<{ success: boolean; provider: string; order_id: number; order_code: string; invoice_number: string; invoice_code: string; invoice_url: string; issued_at: string }> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<{ success: boolean; provider: string; order_id: number; order_code: string; invoice_number: string; invoice_code: string; invoice_url: string; issued_at: string }>('issue_einvoice', { order_id: orderId, provider });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot issue e-invoice');
    }

    // SIMULATED E-INVOICE
    const orders = getLocal<Order[]>(STORAGE_KEYS.ORDERS);
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Không tìm thấy đơn hàng.');

    const invoiceNum = Math.floor(10000000 + Math.random() * 90000000).toString();
    const invoiceCode = `1C26${provider}`;

    return {
      success: true,
      provider,
      order_id: orderId,
      order_code: order.order_code,
      invoice_number: invoiceNum,
      invoice_code: invoiceCode,
      invoice_url: `https://mockinvoice.${provider.toLowerCase()}.vn/verify/INV-${order.order_code}`,
      issued_at: new Date().toISOString()
    };
  },

  // --- CONFIG ---
  getConfig: async (): Promise<SystemConfig[]> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_GET<SystemConfig[]>('get_config');
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot fetch configurations');
    }
    return getLocal<SystemConfig[]>(STORAGE_KEYS.CONFIGS);
  },

  updateConfig: async (key: string, value: string): Promise<SystemConfig> => {
    if (isUsingRealBackend()) {
      const res = await callGAS_POST<SystemConfig>('update_config', { key, value });
      if (res.success && res.data) return res.data;
      throw new Error(res.error || 'Cannot update config');
    }
    const configs = getLocal<SystemConfig[]>(STORAGE_KEYS.CONFIGS);
    const index = configs.findIndex(c => c.key === key);
    if (index !== -1) {
      configs[index].value = value;
    } else {
      configs.push({ key, value });
    }
    setLocal(STORAGE_KEYS.CONFIGS, configs);
    return { key, value };
  }
};
