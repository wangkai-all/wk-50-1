import type {
  FlowerSKU,
  Product,
  DeliverySlot,
  Order,
  Florist,
  Rider,
  SubscriptionPlan,
  SubstitutionRule,
  SubstitutionRecord,
  StoreInventory,
  DeliveryAssignment,
  DashboardStats,
  CartItem,
} from "../../shared/types";
import {
  flowerSkus,
  products,
  deliverySlots,
  florists,
  riders,
  subscriptionPlans,
  substitutionRules,
  storeInventories,
} from "../data/mockData";

interface InventoryLock {
  id: string;
  orderId: string;
  skuId: string;
  quantity: number;
  lockedAt: number;
  expiresAt: number;
}

class MemoryStore {
  private flowerSkus: Map<string, FlowerSKU>;
  private products: Map<string, Product>;
  private deliverySlots: Map<string, DeliverySlot>;
  private orders: Map<string, Order>;
  private florists: Map<string, Florist>;
  private riders: Map<string, Rider>;
  private subscriptionPlans: Map<string, SubscriptionPlan>;
  private substitutionRules: Map<string, SubstitutionRule>;
  private substitutionRecords: Map<string, SubstitutionRecord>;
  private storeInventories: Map<string, StoreInventory>;
  private deliveryAssignments: Map<string, DeliveryAssignment>;
  private carts: Map<string, CartItem[]>;
  private inventoryLocks: Map<string, InventoryLock>;
  private idempotencyKeys: Map<string, { createdAt: number; data?: unknown }>;
  private orderCounter: number;
  private substitutionCounter: number;
  private assignmentCounter: number;
  private inventoryLockCounter: number;
  private readonly LOCK_TTL_MS = 30 * 60 * 1000;
  private readonly IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;

  constructor() {
    this.flowerSkus = new Map();
    this.products = new Map();
    this.deliverySlots = new Map();
    this.orders = new Map();
    this.florists = new Map();
    this.riders = new Map();
    this.subscriptionPlans = new Map();
    this.substitutionRules = new Map();
    this.substitutionRecords = new Map();
    this.storeInventories = new Map();
    this.deliveryAssignments = new Map();
    this.carts = new Map();
    this.inventoryLocks = new Map();
    this.idempotencyKeys = new Map();
    this.orderCounter = 1000;
    this.substitutionCounter = 100;
    this.assignmentCounter = 100;
    this.inventoryLockCounter = 1;
    this.initialize();
  }

  private initialize(): void {
    flowerSkus.forEach((s) => this.flowerSkus.set(s.id, s));
    products.forEach((p) => this.products.set(p.id, p));
    deliverySlots.forEach((s) => this.deliverySlots.set(s.id, s));
    florists.forEach((f) => this.florists.set(f.id, f));
    riders.forEach((r) => this.riders.set(r.id, r));
    subscriptionPlans.forEach((p) => this.subscriptionPlans.set(p.id, p));
    substitutionRules.forEach((r) => this.substitutionRules.set(r.id, r));
    storeInventories.forEach((i) => this.storeInventories.set(i.id, i));
  }

  private generateId(prefix: string, counter: number): string {
    return `${prefix}-${String(counter).padStart(4, "0")}`;
  }

  private cleanExpiredLocks(): void {
    const now = Date.now();
    for (const [lockId, lock] of this.inventoryLocks) {
      if (lock.expiresAt < now) {
        const inv = this.findInventoryBySku(lock.skuId);
        if (inv) {
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - lock.quantity);
        }
        this.inventoryLocks.delete(lockId);
      }
    }
  }

  private cleanExpiredIdempotency(): void {
    const now = Date.now();
    for (const [key, value] of this.idempotencyKeys) {
      if (value.createdAt + this.IDEMPOTENCY_TTL_MS < now) {
        this.idempotencyKeys.delete(key);
      }
    }
  }

  isIdempotent(key: string): boolean {
    this.cleanExpiredIdempotency();
    return this.idempotencyKeys.has(key);
  }

  getIdempotencyData(key: string): unknown | undefined {
    this.cleanExpiredIdempotency();
    return this.idempotencyKeys.get(key)?.data;
  }

  setIdempotency(key: string, data?: unknown): void {
    this.cleanExpiredIdempotency();
    this.idempotencyKeys.set(key, { createdAt: Date.now(), data });
  }

  getAllFlowerSkus(): FlowerSKU[] {
    return Array.from(this.flowerSkus.values());
  }

  getFlowerSkuById(id: string): FlowerSKU | undefined {
    return this.flowerSkus.get(id);
  }

  createFlowerSku(sku: Omit<FlowerSKU, "id">): FlowerSKU {
    const id = this.generateId("sku", this.flowerSkus.size + 1);
    const newSku: FlowerSKU = { ...sku, id };
    this.flowerSkus.set(id, newSku);
    return newSku;
  }

  updateFlowerSku(id: string, updates: Partial<FlowerSKU>): FlowerSKU | undefined {
    const sku = this.flowerSkus.get(id);
    if (!sku) return undefined;
    const updated = { ...sku, ...updates };
    this.flowerSkus.set(id, updated);
    return updated;
  }

  deleteFlowerSku(id: string): boolean {
    return this.flowerSkus.delete(id);
  }

  getAllProducts(): Product[] {
    return Array.from(this.products.values());
  }

  getProductById(id: string): Product | undefined {
    return this.products.get(id);
  }

  getProductsByType(type: Product["type"]): Product[] {
    return Array.from(this.products.values()).filter((p) => p.type === type);
  }

  createProduct(product: Omit<Product, "id">): Product {
    const id = this.generateId("prod", this.products.size + 1);
    const newProduct: Product = { ...product, id };
    this.products.set(id, newProduct);
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Product>): Product | undefined {
    const product = this.products.get(id);
    if (!product) return undefined;
    const updated = { ...product, ...updates };
    this.products.set(id, updated);
    return updated;
  }

  deleteProduct(id: string): boolean {
    return this.products.delete(id);
  }

  getAllDeliverySlots(): DeliverySlot[] {
    return Array.from(this.deliverySlots.values());
  }

  getDeliverySlotById(id: string): DeliverySlot | undefined {
    return this.deliverySlots.get(id);
  }

  getDeliverySlotsByDate(date: string): DeliverySlot[] {
    return Array.from(this.deliverySlots.values()).filter((s) => s.date === date);
  }

  createDeliverySlot(slot: Omit<DeliverySlot, "id">): DeliverySlot {
    const id = this.generateId("slot", this.deliverySlots.size + 1);
    const newSlot: DeliverySlot = { ...slot, id };
    this.deliverySlots.set(id, newSlot);
    return newSlot;
  }

  updateDeliverySlot(id: string, updates: Partial<DeliverySlot>): DeliverySlot | undefined {
    const slot = this.deliverySlots.get(id);
    if (!slot) return undefined;
    const updated = { ...slot, ...updates };
    this.deliverySlots.set(id, updated);
    return updated;
  }

  bookDeliverySlot(id: string): DeliverySlot | undefined {
    const slot = this.deliverySlots.get(id);
    if (!slot) return undefined;
    if (slot.booked >= slot.capacity) return undefined;
    slot.booked += 1;
    return slot;
  }

  cancelDeliverySlot(id: string): DeliverySlot | undefined {
    const slot = this.deliverySlots.get(id);
    if (!slot) return undefined;
    slot.booked = Math.max(0, slot.booked - 1);
    return slot;
  }

  deleteDeliverySlot(id: string): boolean {
    return this.deliverySlots.delete(id);
  }

  getAllOrders(): Order[] {
    return Array.from(this.orders.values());
  }

  getOrderById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  getOrdersByUserId(userId: string): Order[] {
    return Array.from(this.orders.values())
      .filter((o) => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  createOrder(order: Omit<Order, "id" | "createdAt">): Order {
    this.orderCounter += 1;
    const id = this.generateId("order", this.orderCounter);
    const newOrder: Order = {
      ...order,
      id,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  updateOrder(id: string, updates: Partial<Order>): Order | undefined {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, ...updates };
    this.orders.set(id, updated);
    return updated;
  }

  deleteOrder(id: string): boolean {
    return this.orders.delete(id);
  }

  getAllFlorists(): Florist[] {
    return Array.from(this.florists.values());
  }

  getFloristById(id: string): Florist | undefined {
    return this.florists.get(id);
  }

  getAvailableFlorists(): Florist[] {
    return Array.from(this.florists.values()).filter((f) => f.status === "online");
  }

  createFlorist(florist: Omit<Florist, "id">): Florist {
    const id = this.generateId("florist", this.florists.size + 1);
    const newFlorist: Florist = { ...florist, id };
    this.florists.set(id, newFlorist);
    return newFlorist;
  }

  updateFlorist(id: string, updates: Partial<Florist>): Florist | undefined {
    const florist = this.florists.get(id);
    if (!florist) return undefined;
    const updated = { ...florist, ...updates };
    this.florists.set(id, updated);
    return updated;
  }

  assignOrderToFlorist(floristId: string, orderId: string): Florist | undefined {
    const florist = this.florists.get(floristId);
    if (!florist) return undefined;
    florist.currentOrders += 1;
    if (florist.currentOrders >= 5) {
      florist.status = "busy";
    }
    return florist;
  }

  completeFloristOrder(floristId: string): Florist | undefined {
    const florist = this.florists.get(floristId);
    if (!florist) return undefined;
    florist.currentOrders = Math.max(0, florist.currentOrders - 1);
    florist.completedOrders += 1;
    if (florist.currentOrders < 5 && florist.status === "busy") {
      florist.status = "online";
    }
    return florist;
  }

  deleteFlorist(id: string): boolean {
    return this.florists.delete(id);
  }

  getAllRiders(): Rider[] {
    return Array.from(this.riders.values());
  }

  getRiderById(id: string): Rider | undefined {
    return this.riders.get(id);
  }

  getAvailableRiders(requireColdChain: boolean = false): Rider[] {
    return Array.from(this.riders.values()).filter((r) => {
      if (r.status !== "idle") return false;
      if (requireColdChain && !r.hasColdChain) return false;
      return true;
    });
  }

  createRider(rider: Omit<Rider, "id">): Rider {
    const id = this.generateId("rider", this.riders.size + 1);
    const newRider: Rider = { ...rider, id };
    this.riders.set(id, newRider);
    return newRider;
  }

  updateRider(id: string, updates: Partial<Rider>): Rider | undefined {
    const rider = this.riders.get(id);
    if (!rider) return undefined;
    const updated = { ...rider, ...updates };
    this.riders.set(id, updated);
    return updated;
  }

  deleteRider(id: string): boolean {
    return this.riders.delete(id);
  }

  getAllSubscriptionPlans(): SubscriptionPlan[] {
    return Array.from(this.subscriptionPlans.values());
  }

  getSubscriptionPlanById(id: string): SubscriptionPlan | undefined {
    return this.subscriptionPlans.get(id);
  }

  createSubscriptionPlan(plan: Omit<SubscriptionPlan, "id">): SubscriptionPlan {
    const id = this.generateId("sub", this.subscriptionPlans.size + 1);
    const newPlan: SubscriptionPlan = { ...plan, id };
    this.subscriptionPlans.set(id, newPlan);
    return newPlan;
  }

  updateSubscriptionPlan(id: string, updates: Partial<SubscriptionPlan>): SubscriptionPlan | undefined {
    const plan = this.subscriptionPlans.get(id);
    if (!plan) return undefined;
    const updated = { ...plan, ...updates };
    this.subscriptionPlans.set(id, updated);
    return updated;
  }

  deleteSubscriptionPlan(id: string): boolean {
    return this.subscriptionPlans.delete(id);
  }

  getAllSubstitutionRules(): SubstitutionRule[] {
    return Array.from(this.substitutionRules.values());
  }

  getSubstitutionRuleById(id: string): SubstitutionRule | undefined {
    return this.substitutionRules.get(id);
  }

  getSubstitutionRuleBySku(skuId: string): SubstitutionRule | undefined {
    return Array.from(this.substitutionRules.values()).find((r) => r.originalSkuId === skuId);
  }

  createSubstitutionRule(rule: Omit<SubstitutionRule, "id">): SubstitutionRule {
    const id = this.generateId("rule", this.substitutionRules.size + 1);
    const newRule: SubstitutionRule = { ...rule, id };
    this.substitutionRules.set(id, newRule);
    return newRule;
  }

  updateSubstitutionRule(id: string, updates: Partial<SubstitutionRule>): SubstitutionRule | undefined {
    const rule = this.substitutionRules.get(id);
    if (!rule) return undefined;
    const updated = { ...rule, ...updates };
    this.substitutionRules.set(id, updated);
    return updated;
  }

  deleteSubstitutionRule(id: string): boolean {
    return this.substitutionRules.delete(id);
  }

  getAllSubstitutionRecords(): SubstitutionRecord[] {
    return Array.from(this.substitutionRecords.values());
  }

  getSubstitutionRecordById(id: string): SubstitutionRecord | undefined {
    return this.substitutionRecords.get(id);
  }

  getSubstitutionRecordsByOrder(orderId: string): SubstitutionRecord[] {
    return Array.from(this.substitutionRecords.values()).filter((r) => r.orderId === orderId);
  }

  createSubstitutionRecord(record: Omit<SubstitutionRecord, "id">): SubstitutionRecord {
    this.substitutionCounter += 1;
    const id = this.generateId("subst", this.substitutionCounter);
    const newRecord: SubstitutionRecord = { ...record, id };
    this.substitutionRecords.set(id, newRecord);
    return newRecord;
  }

  updateSubstitutionRecord(id: string, updates: Partial<SubstitutionRecord>): SubstitutionRecord | undefined {
    const record = this.substitutionRecords.get(id);
    if (!record) return undefined;
    const updated = { ...record, ...updates };
    this.substitutionRecords.set(id, updated);
    return updated;
  }

  deleteSubstitutionRecord(id: string): boolean {
    return this.substitutionRecords.delete(id);
  }

  getAllStoreInventories(): StoreInventory[] {
    return Array.from(this.storeInventories.values());
  }

  getStoreInventoryById(id: string): StoreInventory | undefined {
    return this.storeInventories.get(id);
  }

  getInventoryBySku(skuId: string): StoreInventory | undefined {
    return this.findInventoryBySku(skuId);
  }

  private findInventoryBySku(skuId: string): StoreInventory | undefined {
    return Array.from(this.storeInventories.values()).find((i) => i.skuId === skuId);
  }

  getInventoriesByStore(storeId: string): StoreInventory[] {
    return Array.from(this.storeInventories.values()).filter((i) => i.storeId === storeId);
  }

  createStoreInventory(inventory: Omit<StoreInventory, "id">): StoreInventory {
    const id = this.generateId("inv", this.storeInventories.size + 1);
    const newInventory: StoreInventory = { ...inventory, id };
    this.storeInventories.set(id, newInventory);
    return newInventory;
  }

  updateStoreInventory(id: string, updates: Partial<StoreInventory>): StoreInventory | undefined {
    const inventory = this.storeInventories.get(id);
    if (!inventory) return undefined;
    const updated = { ...inventory, ...updates };
    this.storeInventories.set(id, updated);
    return updated;
  }

  getAvailableQuantity(skuId: string): number {
    const inv = this.findInventoryBySku(skuId);
    if (!inv) return 0;
    return Math.max(0, inv.quantity - inv.reservedQuantity);
  }

  lockInventory(orderId: string, skuId: string, quantity: number): boolean {
    this.cleanExpiredLocks();
    const inv = this.findInventoryBySku(skuId);
    if (!inv) return false;

    const available = inv.quantity - inv.reservedQuantity;
    if (available < quantity) return false;

    this.inventoryLockCounter += 1;
    const lockId = this.generateId("lock", this.inventoryLockCounter);
    const now = Date.now();

    const lock: InventoryLock = {
      id: lockId,
      orderId,
      skuId,
      quantity,
      lockedAt: now,
      expiresAt: now + this.LOCK_TTL_MS,
    };

    inv.reservedQuantity += quantity;
    this.inventoryLocks.set(lockId, lock);
    return true;
  }

  unlockInventory(orderId: string): boolean {
    this.cleanExpiredLocks();
    let unlocked = false;
    for (const [lockId, lock] of this.inventoryLocks) {
      if (lock.orderId === orderId) {
        const inv = this.findInventoryBySku(lock.skuId);
        if (inv) {
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - lock.quantity);
        }
        this.inventoryLocks.delete(lockId);
        unlocked = true;
      }
    }
    return unlocked;
  }

  confirmInventoryLock(orderId: string): boolean {
    this.cleanExpiredLocks();
    let confirmed = false;
    for (const [lockId, lock] of this.inventoryLocks) {
      if (lock.orderId === orderId) {
        const inv = this.findInventoryBySku(lock.skuId);
        if (inv) {
          inv.quantity = Math.max(0, inv.quantity - lock.quantity);
          inv.reservedQuantity = Math.max(0, inv.reservedQuantity - lock.quantity);
        }
        this.inventoryLocks.delete(lockId);
        confirmed = true;
      }
    }
    return confirmed;
  }

  getLowStockAlerts(threshold: number = 50): StoreInventory[] {
    return Array.from(this.storeInventories.values()).filter((i) => {
      const available = i.quantity - i.reservedQuantity;
      return available < threshold;
    });
  }

  deleteStoreInventory(id: string): boolean {
    return this.storeInventories.delete(id);
  }

  getAllDeliveryAssignments(): DeliveryAssignment[] {
    return Array.from(this.deliveryAssignments.values());
  }

  getDeliveryAssignmentById(id: string): DeliveryAssignment | undefined {
    return this.deliveryAssignments.get(id);
  }

  getDeliveryAssignmentsByRider(riderId: string): DeliveryAssignment[] {
    return Array.from(this.deliveryAssignments.values()).filter((a) => a.riderId === riderId);
  }

  getPendingDeliveryAssignments(): DeliveryAssignment[] {
    return Array.from(this.deliveryAssignments.values()).filter((a) => a.status === "pending");
  }

  createDeliveryAssignment(assignment: Omit<DeliveryAssignment, "id" | "createdAt">): DeliveryAssignment {
    this.assignmentCounter += 1;
    const id = this.generateId("assign", this.assignmentCounter);
    const newAssignment: DeliveryAssignment = {
      ...assignment,
      id,
      createdAt: new Date().toISOString(),
    };
    this.deliveryAssignments.set(id, newAssignment);
    return newAssignment;
  }

  updateDeliveryAssignment(id: string, updates: Partial<DeliveryAssignment>): DeliveryAssignment | undefined {
    const assignment = this.deliveryAssignments.get(id);
    if (!assignment) return undefined;
    const updated = { ...assignment, ...updates };
    this.deliveryAssignments.set(id, updated);
    return updated;
  }

  deleteDeliveryAssignment(id: string): boolean {
    return this.deliveryAssignments.delete(id);
  }

  getCart(userId: string): CartItem[] {
    return this.carts.get(userId) || [];
  }

  addToCart(userId: string, item: CartItem): CartItem[] {
    const cart = this.carts.get(userId) || [];
    const existingIndex = cart.findIndex((i) => i.productId === item.productId);
    if (existingIndex >= 0) {
      cart[existingIndex].quantity += item.quantity;
    } else {
      cart.push(item);
    }
    this.carts.set(userId, cart);
    return cart;
  }

  updateCartItem(userId: string, productId: string, quantity: number): CartItem[] {
    const cart = this.carts.get(userId) || [];
    const item = cart.find((i) => i.productId === productId);
    if (item) {
      item.quantity = quantity;
    }
    this.carts.set(userId, cart);
    return cart;
  }

  removeFromCart(userId: string, productId: string): CartItem[] {
    const cart = (this.carts.get(userId) || []).filter((i) => i.productId !== productId);
    this.carts.set(userId, cart);
    return cart;
  }

  clearCart(userId: string): void {
    this.carts.delete(userId);
  }

  getDashboardStats(): DashboardStats {
    const today = new Date().toISOString().split("T")[0];
    const todayOrders = Array.from(this.orders.values()).filter(
      (o) => o.createdAt.split("T")[0] === today
    ).length;

    const pendingFlorist = Array.from(this.orders.values()).filter(
      (o) => o.status === "pending_florist"
    ).length;

    const pendingRider = Array.from(this.orders.values()).filter(
      (o) => o.status === "pending_rider"
    ).length;

    const todayRevenue = Array.from(this.orders.values())
      .filter((o) => o.createdAt.split("T")[0] === today && o.status !== "cancelled" && o.status !== "refunded")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const lowStockAlerts = this.getLowStockAlerts().length;

    const substitutionPending = Array.from(this.substitutionRecords.values()).filter(
      (r) => r.status === "pending_user"
    ).length;

    return {
      todayOrders,
      pendingFlorist,
      pendingRider,
      todayRevenue,
      lowStockAlerts,
      substitutionPending,
    };
  }
}

export const memoryStore = new MemoryStore();
