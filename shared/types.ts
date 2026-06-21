export type Season = "spring" | "summer" | "autumn" | "winter" | "all";

export type ProductType = "bouquet" | "giftbox" | "subscription";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "pending_florist"
  | "florist_accepted"
  | "making"
  | "completed_making"
  | "pending_rider"
  | "rider_accepted"
  | "picked_up"
  | "delivering"
  | "delivered"
  | "completed"
  | "refunding"
  | "refunded"
  | "cancelled";

export type SubstitutionStatus =
  | "pending_user"
  | "user_confirmed"
  | "auto_confirmed"
  | "rejected";

export type DeliveryAssignmentStatus =
  | "pending"
  | "assigned"
  | "picked"
  | "delivering"
  | "completed";

export interface FlowerSKU {
  id: string;
  name: string;
  meaning: string;
  season: Season[];
  price: number;
  image: string;
  shelfLifeDays: number;
  color: string;
}

export interface Product {
  id: string;
  type: ProductType;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  flowers: { skuId: string; quantity: number }[];
  images: string[];
  tags: string[];
  seasonTag: Season;
  isHot?: boolean;
  isNew?: boolean;
  stock: number;
}

export interface DeliverySlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  isFestival: boolean;
  isLimited: boolean;
  label?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
}

export interface GreetingCard {
  style: "classic" | "modern" | "minimal";
  content: string;
  sender?: string;
}

export interface PhotoPlaceholder {
  status: "pending" | "uploaded";
  url?: string;
  uploadedAt?: string;
}

export interface SubstitutionRecord {
  id: string;
  orderId: string;
  originalSkus: { skuId: string; skuName: string; quantity: number }[];
  substituteSkus: { skuId: string; skuName: string; quantity: number }[];
  status: SubstitutionStatus;
  notificationIdempotencyKey: string;
  notifiedAt?: string;
  confirmedAt?: string;
  priceAdjustment: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliverySlotId: string;
  deliverySlot?: DeliverySlot;
  greetingCard?: GreetingCard;
  isAnonymous: boolean;
  message?: string;
  photoPlaceholder?: PhotoPlaceholder;
  createdAt: string;
  floristId?: string;
  floristName?: string;
  riderId?: string;
  riderName?: string;
  substitution?: SubstitutionRecord;
  trackingEvents?: { status: string; time: string; description: string }[];
}

export interface Florist {
  id: string;
  name: string;
  avatar: string;
  storeId: string;
  storeName: string;
  status: "online" | "offline" | "busy";
  currentOrders: number;
  rating: number;
  completedOrders: number;
}

export interface Rider {
  id: string;
  name: string;
  avatar: string;
  status: "idle" | "picking" | "delivering";
  hasColdChain: boolean;
  currentLocation: { lat: number; lng: number };
  rating: number;
  completedDeliveries: number;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  order: Order;
  riderId?: string;
  rider?: Rider;
  distanceKm: number;
  estimatedMinutes: number;
  requireColdChain: boolean;
  status: DeliveryAssignmentStatus;
  createdAt: string;
}

export interface SubstitutionRule {
  id: string;
  originalSkuId: string;
  originalSkuName: string;
  substituteSkuIds: string[];
  autoConfirm: boolean;
  notifyUser: boolean;
  priceAdjustment: number;
}

export interface StoreInventory {
  id: string;
  storeId: string;
  storeName: string;
  skuId: string;
  skuName: string;
  quantity: number;
  reservedQuantity: number;
  receivedAt: string;
  expireAt: string;
  wastage: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  frequency: "weekly" | "biweekly";
  durationWeeks: number;
  pricePerDelivery: number;
  totalPrice: number;
  discountPercent: number;
  benefits: string[];
  image: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  greetingCard?: GreetingCard;
  isAnonymous: boolean;
  message?: string;
  deliverySlotId?: string;
}

export interface DashboardStats {
  todayOrders: number;
  pendingFlorist: number;
  pendingRider: number;
  todayRevenue: number;
  lowStockAlerts: number;
  substitutionPending: number;
}
