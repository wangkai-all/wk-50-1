## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 Client"
        A1["C端用户Web"]
        A2["花艺师工作台"]
        A3["骑手工作台"]
        A4["管理后台"]
    end

    subgraph "API Gateway"
        B["Express API Gateway"]
    end

    subgraph "后端服务层"
        C1["商品服务 Product"]
        C2["库存服务 Inventory"]
        C3["订单服务 Order"]
        C4["制作履约服务 Fulfillment"]
        C5["配送派单服务 Delivery"]
        C6["订阅计费服务 Subscription"]
        C7["支付服务 Payment"]
    end

    subgraph "数据层"
        D1["PostgreSQL 主库"]
        D2["Redis 缓存/分布式锁"]
        D3["内存数据 Mock（开发）"]
    end

    subgraph "外部服务"
        E1["沙箱支付 Sandbox"]
        E2["短信/通知服务"]
    end

    A1 & A2 & A3 & A4 --> B
    B --> C1 & C2 & C3 & C4 & C5 & C6 & C7
    C1 & C2 & C3 & C4 & C5 & C6 & C7 --> D1 & D2
    C7 --> E1
    C3 & C4 --> E2
```

## 2. 技术选型

- **前端**：React 18 + TypeScript + Vite
- **状态管理**：Zustand
- **样式**：TailwindCSS 3
- **路由**：React Router DOM
- **图标**：Lucide React
- **后端**：Express 4 + TypeScript + ESM
- **数据库**：PostgreSQL（生产）/ 内存数据模拟（开发）
- **缓存与分布式锁**：Redis（用于节日并发库存扣减幂等控制）
- **API 契约**：TypeScript 共享类型定义

---

## 3. 路由定义

### 3.1 C 端用户路由

| 路由 | 用途 |
|------|------|
| `/` | 首页 - 商品推荐与分类 |
| `/product/:id` | 商品详情页 |
| `/cart` | 购物车 |
| `/checkout` | 结算页 |
| `/orders` | 订单列表 |
| `/orders/:id` | 订单详情 |
| `/subscription` | 订阅周花 |

### 3.2 花艺师工作台路由

| 路由 | 用途 |
|------|------|
| `/florist` | 花艺师工作台 - 订单池 |
| `/florist/orders/:id` | 订单制作详情 |

### 3.3 骑手工作台路由

| 路由 | 用途 |
|------|------|
| `/rider` | 骑手工作台 - 派单列表 |
| `/rider/orders/:id` | 配送详情 |

### 3.4 管理后台路由

| 路由 | 用途 |
|------|------|
| `/admin` | 数据看板 |
| `/admin/products` | 商品/SKU 管理 |
| `/admin/inventory` | 库存管理 |
| `/admin/orders` | 订单监控 |
| `/admin/substitution` | Substitution 规则 |
| `/admin/subscription` | 订阅计费配置 |

---

## 4. API 定义

### 4.1 共享类型定义

```typescript
// Flower SKU 花材
interface FlowerSKU {
  id: string;
  name: string;
  meaning: string;      // 花语
  season: Season[];      // 季节性
  price: number;
  image: string;
  shelfLifeDays: number; // 保鲜期
}

type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all';

// 商品
interface Product {
  id: string;
  type: 'bouquet' | 'giftbox' | 'subscription';
  name: string;
  description: string;
  price: number;
  flowers: { skuId: string; quantity: number }[];
  images: string[];
  tags: string[];
  seasonTag: Season;
}

// 配送时段
interface DeliverySlot {
  id: string;
  date: string;          // YYYY-MM-DD
  startTime: string;     // HH:mm
  endTime: string;       // HH:mm
  capacity: number;      // 容量
  booked: number;        // 已预订
  isFestival: boolean;   // 是否节日
  isLimited: boolean;    // 是否限流
}

// 订单
interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliverySlotId: string;
  greetingCard?: GreetingCard;
  isAnonymous: boolean;
  message?: string;
  photoPlaceholder?: PhotoPlaceholder;
  createdAt: string;
  substitution?: SubstitutionRecord;
}

type OrderStatus = 
  | 'pending_payment'
  | 'paid'
  | 'pending_florist'
  | 'florist_accepted'
  | 'making'
  | 'completed_making'
  | 'pending_rider'
  | 'rider_accepted'
  | 'picked_up'
  | 'delivering'
  | 'delivered'
  | 'completed'
  | 'refunding'
  | 'refunded'
  | 'cancelled';

interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

interface GreetingCard {
  style: 'classic' | 'modern' | 'minimal';
  content: string;
  sender?: string;
}

interface PhotoPlaceholder {
  status: 'pending' | 'uploaded';
  url?: string;
  uploadedAt?: string;
}

// 花艺师
interface Florist {
  id: string;
  name: string;
  storeId: string;
  status: 'online' | 'offline' | 'busy';
  currentOrders: number;
}

// 骑手
interface Rider {
  id: string;
  name: string;
  status: 'idle' | 'picking' | 'delivering';
  hasColdChain: boolean;   // 是否冷链
  currentLocation: { lat: number; lng: number };
  rating: number;
}

// 配送派单
interface DeliveryAssignment {
  id: string;
  orderId: string;
  riderId?: string;
  distanceKm: number;
  estimatedMinutes: number;
  requireColdChain: boolean;
  status: 'pending' | 'assigned' | 'picked' | 'delivering' | 'completed';
}

// Substitution 规则
interface SubstitutionRule {
  id: string;
  originalSkuId: string;
  substituteSkuIds: string[];   // 按优先级排序
  autoConfirm: boolean;          // 是否自动确认
  notifyUser: boolean;           // 是否通知用户
  priceAdjustment: number;       // 价格调整策略（-10代表减10元，0代表等价，10代表加10元）
}

// Substitution 记录
interface SubstitutionRecord {
  id: string;
  orderId: string;
  originalSkus: { skuId: string; quantity: number }[];
  substituteSkus: { skuId: string; quantity: number }[];
  status: 'pending_user' | 'user_confirmed' | 'auto_confirmed' | 'rejected';
  notificationIdempotencyKey: string;  // 通知幂等键
  notifiedAt?: string;
  confirmedAt?: string;
}

// 门店库存
interface StoreInventory {
  id: string;
  storeId: string;
  skuId: string;
  quantity: number;
  reservedQuantity: number;    // 预扣库存
  receivedAt: string;           // 入库时间
  expireAt: string;             // 过期时间（保鲜期）
  wastage: number;              // 损耗数量
}

// 订阅计费
interface SubscriptionPlan {
  id: string;
  name: string;
  frequency: 'weekly' | 'biweekly';
  durationWeeks: number;
  pricePerDelivery: number;
  totalPrice: number;
  discountPercent: number;
  benefits: string[];
}
```

### 4.2 后端 API 契约

```typescript
// 商品服务 API
interface ProductAPI {
  'GET /api/products': {
    query: { type?: Product['type']; season?: Season; page?: number; limit?: number };
    response: { items: Product[]; total: number };
  };
  'GET /api/products/:id': {
    response: Product & { availableStock: boolean };
  };
  'GET /api/skus': {
    response: FlowerSKU[];
  };
}

// 库存服务 API
interface InventoryAPI {
  'GET /api/inventory/store/:storeId': {
    response: StoreInventory[];
  };
  'POST /api/inventory/reserve': {
    body: {
      orderId: string;
      items: { productId: string; quantity: number }[];
      idempotencyKey: string;
    };
    response: { success: boolean; reservationId?: string };
  };
  'POST /api/inventory/confirm': {
    body: { reservationId: string; orderId: string };
    response: { success: boolean };
  };
  'POST /api/inventory/release': {
    body: { reservationId: string };
    response: { success: boolean };
  };
  'POST /api/inventory/wastage': {
    body: { skuId: string; quantity: number; reason: string };
    response: { success: boolean };
  };
}

// 订单服务 API
interface OrderAPI {
  'POST /api/orders': {
    body: {
      items: OrderItem[];
      deliverySlotId: string;
      greetingCard?: GreetingCard;
      isAnonymous: boolean;
      message?: string;
    };
    response: Order;
  };
  'GET /api/orders': {
    query: { status?: OrderStatus; page?: number; limit?: number };
    response: { items: Order[]; total: number };
  };
  'GET /api/orders/:id': {
    response: Order & { deliverySlot: DeliverySlot };
  };
  'POST /api/orders/:id/refund': {
    body: { reason: string };
    response: { success: boolean; refundAmount: number };
  };
}

// 配送服务 API
interface DeliveryAPI {
  'GET /api/delivery/slots': {
    query: { date?: string };
    response: DeliverySlot[];
  };
  'POST /api/delivery/assign': {
    body: { orderId: string; requireColdChain: boolean };
    response: DeliveryAssignment;
  };
  'POST /api/delivery/rider/accept': {
    body: { assignmentId: string; riderId: string };
    response: { success: boolean };
  };
  'POST /api/delivery/picked': {
    body: { assignmentId: string };
    response: { success: boolean };
  };
  'POST /api/delivery/delivered': {
    body: { assignmentId: string; photoUrl?: string };
    response: { success: boolean };
  };
}

// 制作履约服务 API
interface FulfillmentAPI {
  'GET /api/fulfillment/pending': {
    response: Order[];
  };
  'POST /api/fulfillment/accept': {
    body: { orderId: string; floristId: string };
    response: { success: boolean };
  };
  'POST /api/fulfillment/status': {
    body: { orderId: string; status: 'making' | 'completed_making' };
    response: { success: boolean };
  };
  'GET /api/substitution/check': {
    query: { orderId: string };
    response: { needsSubstitution: boolean; suggestion?: SubstitutionRecord };
  };
  'POST /api/substitution/notify': {
    body: {
      orderId: string;
      substitution: SubstitutionRecord;
      idempotencyKey: string;
    };
    response: { success: boolean; alreadyNotified: boolean };
  };
  'POST /api/substitution/confirm': {
    body: { recordId: string; confirmed: boolean };
    response: { success: boolean };
  };
}

// 支付服务 API
interface PaymentAPI {
  'POST /api/payment/sandbox/pay': {
    body: { orderId: string; amount: number; paymentMethod: string };
    response: { success: boolean; transactionId: string };
  };
  'POST /api/payment/sandbox/refund': {
    body: { orderId: string; amount: number; reason: string };
    response: { success: boolean; refundId: string };
  };
}

// 订阅计费服务 API
interface SubscriptionAPI {
  'GET /api/subscription/plans': {
    response: SubscriptionPlan[];
  };
  'POST /api/subscription/subscribe': {
    body: { planId: string; startDate: string };
    response: { subscriptionId: string; nextDeliveryDate: string };
  };
}
```

---

## 5. 服务端分层架构

```mermaid
graph TB
    subgraph "Express Routes 路由层"
        R1["product.routes.ts"]
        R2["inventory.routes.ts"]
        R3["order.routes.ts"]
        R4["fulfillment.routes.ts"]
        R5["delivery.routes.ts"]
        R6["subscription.routes.ts"]
        R7["payment.routes.ts"]
    end

    subgraph "Service 业务层"
        S1["ProductService"]
        S2["InventoryService"]
        S3["OrderService"]
        S4["FulfillmentService"]
        S5["DeliveryService"]
        S6["SubscriptionService"]
        S7["PaymentService"]
    end

    subgraph "Repository 数据层"
        P1["ProductRepository"]
        P2["InventoryRepository"]
        P3["OrderRepository"]
        P4["FulfillmentRepository"]
        P5["DeliveryRepository"]
        P6["SubscriptionRepository"]
        P7["PaymentRepository"]
    end

    subgraph "数据存储"
        DB1["PostgreSQL / In-Memory Store"]
        DB2["Redis Cache & Distributed Lock"]
    end

    R1 --> S1 --> P1 --> DB1
    R2 --> S2 --> P2 --> DB1 & DB2
    R3 --> S3 --> P3 --> DB1
    R4 --> S4 --> P4 --> DB1 & DB2
    R5 --> S5 --> P5 --> DB1
    R6 --> S6 --> P6 --> DB1
    R7 --> S7 --> P7 --> DB1
```

---

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    FLOWER_SKU {
        string id PK
        string name
        string meaning
        string season
        decimal price
        int shelf_life_days
    }

    PRODUCT {
        string id PK
        string type
        string name
        text description
        decimal price
        string season_tag
    }

    PRODUCT_FLOWER {
        string product_id FK
        string sku_id FK
        int quantity
    }

    STORE_INVENTORY {
        string id PK
        string store_id
        string sku_id FK
        int quantity
        int reserved_quantity
        datetime received_at
        datetime expire_at
        int wastage
    }

    DELIVERY_SLOT {
        string id PK
        date slot_date
        string start_time
        string end_time
        int capacity
        int booked
        boolean is_festival
        boolean is_limited
    }

    ORDER_TABLE {
        string id PK
        string user_id
        decimal total_amount
        string status
        string delivery_slot_id FK
        boolean is_anonymous
        text message
        string greeting_card_style
        text greeting_card_content
    }

    ORDER_ITEM {
        string id PK
        string order_id FK
        string product_id FK
        int quantity
        decimal price
    }

    SUBSTITUTION_RULE {
        string id PK
        string original_sku_id FK
        boolean auto_confirm
        boolean notify_user
        decimal price_adjustment
    }

    SUBSTITUTION_RECORD {
        string id PK
        string order_id FK
        string status
        string idempotency_key
        datetime notified_at
    }

    FLORIST {
        string id PK
        string name
        string store_id
        string status
    }

    RIDER {
        string id PK
        string name
        string status
        boolean has_cold_chain
        decimal rating
    }

    DELIVERY_ASSIGNMENT {
        string id PK
        string order_id FK
        string rider_id FK
        decimal distance_km
        int estimated_minutes
        boolean require_cold_chain
        string status
    }

    SUBSCRIPTION_PLAN {
        string id PK
        string name
        string frequency
        int duration_weeks
        decimal price_per_delivery
        decimal total_price
        int discount_percent
    }

    PRODUCT ||--o{ PRODUCT_FLOWER : contains
    FLOWER_SKU ||--o{ PRODUCT_FLOWER : "used in"
    FLOWER_SKU ||--o{ STORE_INVENTORY : stocked
    FLOWER_SKU ||--o{ SUBSTITUTION_RULE : "substituted by"
    DELIVERY_SLOT ||--o{ ORDER_TABLE : "for slot"
    ORDER_TABLE ||--o{ ORDER_ITEM : has
    ORDER_TABLE ||--o{ SUBSTITUTION_RECORD : "may have"
    ORDER_TABLE ||--o{ DELIVERY_ASSIGNMENT : dispatched
    RIDER ||--o{ DELIVERY_ASSIGNMENT : assigned
```

### 6.2 关键机制说明

#### 节日并发库存扣减

1. **分布式锁**：使用 Redis `SETNX` 实现，key = `lock:inventory:{skuId}`
2. **库存预扣**：下单时先预扣 `reserved_quantity`，支付成功后确认扣减；超时未支付自动释放
3. **幂等性**：使用 `idempotencyKey` 防重复扣减，Redis 记录已处理的 key

#### Substitution 通知幂等

1. **幂等键**：`idempotencyKey = md5(orderId + substitutionId)`
2. **通知去重**：通知前先检查 Redis 中是否已存在该 key，存在则跳过
3. **状态确认**：Substitution 状态机 `pending_user → user_confirmed/auto_confirmed/rejected`，只允许单向流转
4. **最终一致性**：通知发送后通过定时任务补偿未确认的记录
