import 'server-only';

import { desc, eq } from 'drizzle-orm';
import { db } from '@/app/lib/db';
import { 
  customers, 
  orders, 
  orderItems, 
  products 
} from '@/app/lib/db/schema';
import { requireAdmin } from "@/app/lib/auth/session";

// Retrieve orders with their customer information.
export async function getOrders() {
  await requireAdmin();

  return db.select({
    id: orders.id,
    status: orders.status,
    total: orders.total,
    createdAt: orders.createdAt,
    customerName: customers.name,
    customerEmail: customers.email,
  })
  .from(orders)
  .innerJoin(
    customers, 
    eq(orders.customerId, customers.id))
  .orderBy(desc(orders.createdAt), desc(orders.id));
}

// Retrieve one order with customer information.
export async function getOrderById(id: number) {
  await requireAdmin();
  
  const [order] = await db
    .select({ 
 
      id: orders.id,
      status: orders.status,
      total: orders.total,
      createdAt: orders.createdAt,
      customerName: customers.name,
      customerEmail: customers.email,
    })
    .from(orders)
    .innerJoin(
      customers, 
      eq(orders.customerId, customers.id))
    .where(eq(orders.id, id))
    .limit(1);

    if (!order) return null;
    
    const items = await db
      .select({
        productId: products.id,
        sku: products.sku,
        productName: products.name,
        quantity: orderItems.quantity,
        unitPrice: products.price,
      })
      .from(orderItems)
      .innerJoin(
        products, 
        eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return {
      ...order,
      items,
    };
}