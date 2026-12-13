export type Role = 'admin' | 'cashier'
export type ProductStatus = 'draft' | 'available' | 'sold' | 'archived'
export type Condition = 'like_new' | 'very_good' | 'good' | 'minor_defect'
export type PaymentMethod = 'cash' | 'qris' | 'transfer'
export type TransactionStatus = 'completed' | 'cancelled'
export type MovementReason =
  | 'initial' | 'sale' | 'sale_cancel' | 'restock' | 'damaged' | 'lost' | 'correction'

export interface User {
  id: string
  name: string
  email: string
  /** Demo lokal saja. Di Supabase, kata sandi dikelola Supabase Auth. */
  password: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
  sortOrder: number
  isActive: boolean
}

export interface ProductImage {
  id: string
  url: string
  isPrimary: boolean
  /** Path di bucket Storage product-images (mode Supabase saja). */
  storagePath?: string | null
}

export interface Product {
  id: string
  sku: string
  name: string
  categoryId: string
  brand: string
  size: string
  color: string
  condition: Condition
  defectNotes: string
  description: string
  price: number
  costPrice: number | null
  stock: number
  status: ProductStatus
  images: ProductImage[]
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface StockMovement {
  id: string
  productId: string
  productSku: string
  productName: string
  changeQty: number
  stockBefore: number
  stockAfter: number
  reason: MovementReason
  note: string
  referenceCode: string
  createdBy: string
  createdByName: string
  createdAt: string
}

export interface TransactionItem {
  productId: string
  productName: string
  productSku: string
  categoryName: string
  unitPrice: number
  unitCost: number | null
  quantity: number
  lineTotal: number
}

export interface Transaction {
  id: string
  code: string
  cashierId: string
  cashierName: string
  items: TransactionItem[]
  subtotal: number
  discountAmount: number
  total: number
  paymentMethod: PaymentMethod
  amountPaid: number
  changeAmount: number
  status: TransactionStatus
  cancelledBy: string | null
  cancelledByName: string | null
  cancelledAt: string | null
  cancelReason: string | null
  idempotencyKey: string
  createdAt: string
}

export interface StoreSettings {
  name: string
  description: string
  address: string
  openingHours: string
  whatsappNumber: string
  logoUrl: string
}

export interface AuditLog {
  id: string
  actorId: string
  actorName: string
  action: string
  entityType: string
  entityId: string
  detail: string
  createdAt: string
}

export interface Database {
  users: User[]
  categories: Category[]
  products: Product[]
  movements: StockMovement[]
  transactions: Transaction[]
  settings: StoreSettings
  auditLogs: AuditLog[]
  counters: { sku: number; trx: number }
}

export const CONDITION_LABEL: Record<Condition, string> = {
  like_new: 'Seperti Baru',
  very_good: 'Sangat Baik',
  good: 'Baik',
  minor_defect: 'Ada Cacat Ringan',
}

export const STATUS_LABEL: Record<ProductStatus, string> = {
  draft: 'Draft',
  available: 'Tersedia',
  sold: 'Terjual',
  archived: 'Diarsipkan',
}

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
}

export const MOVEMENT_LABEL: Record<MovementReason, string> = {
  initial: 'Stok awal',
  sale: 'Penjualan',
  sale_cancel: 'Pembatalan penjualan',
  restock: 'Restok',
  damaged: 'Rusak',
  lost: 'Hilang',
  correction: 'Koreksi opname',
}
