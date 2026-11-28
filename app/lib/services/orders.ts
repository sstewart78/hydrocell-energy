import "server-only";

import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/app/lib/db";
import {
  customers,
  products,
  orders,
  orderItems,
} from "@/app/lib/db/schema";

type OrderRequest = {
  customerId: number;
  items: {
    productId: number;
    quantity: number;
  }[];
};

// Convert DECIMAL strings to integer cents.
function toCents(price: string): bigint {
  if (!/^\d+(\.\d{1,2})?$/.test(price)) {
    throw new Error("Invalid product price");
  }

  const [whole, fraction = ""] = price.split(".");
  return BigInt(whole) * 100n +
    BigInt(fraction.padEnd(2, "0"));
}

export async function createOrder(request: OrderRequest) {
  if (!Number.isSafeInteger(request.customerId)
    || request.customerId <= 0 
    || !Array.isArray(request.items)
    || request.items.length === 0) {
    throw new Error("Invalid order request.");
  }

  // Consolidate duplicate product IDs.
  const quantities = new Map<number, number>();

  for (const item of request.items) {
    if (!Number.isSafeInteger(item.productId)
      || item.productId <= 0 
      || !Number.isSafeInteger(item.quantity)
      || item.quantity <= 0) 
    {
      throw new Error("Invalid order item.");    
    }

    const quantity = (quantities.get(item.quantity) ?? 0) + item.quantity;

    if (!Number.isSafeInteger(quantity)) {
      throw new Error("Invalid quantity");
    }

    quantities.set(item.productId, quantity);
  }

  return db.transaction(async (tx) =>{
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, request.customerId));

    if (!customer) {
      throw new Error("Customer not found");
    }

    const lineItems: {
      productId: number;
      quantity: number;
      unitPrice: string;
    }[] = [];

    let totalCents = 0n;
      
    // Consistent lock acquisition order.
    for (const [productId, quantity] of 
      [...quantities].sort((a, b) => a[0] - b[0])) {
        
      const [product] = await tx
        .select()
        .from(products)
        .where(eq(products.id, productId));

      if (!product) {
        throw new Error(`Product ${productId} not found`);
      }

      // Atomic conditional update prevents overselling.
      const [result] = await tx
        .update(products)
        .set({
          stock: sql`${products.stock} - ${quantity}`,
        })
        .where(
          and(
            eq(products.id, productId),
            gte(products.stock, quantity)
          )
        );
        
        if (result.affectedRows !== 1) {
          throw new Error(
            `Insufficient inventory for ${product.sku}`
          );
        }
        
        totalCents += toCents(product.price) * BigInt(quantity);

        lineItems.push({
          productId,
          quantity,
          unitPrice: product.price,
        });
      }

    if (totalCents > 999999999999n) {
      throw new Error("Order total exceeds allowed limit");
    }

    const total = `${totalCents / 100n}.${String(totalCents % 100n).padStart(2, "0")}`;
      
    const [created] = await tx
      .insert(orders)
      .values({
        customerId: request.customerId,
        status: "pending",
        total,
      })
      .$returningId();
       
    await tx.insert(orderItems).values(
      lineItems.map((item) => ({
        ...item,
        orderId: created.id,
      }))
    );

    return {
      orderId: created.id,
      status: "pending" as const,
      total,
    };
  })
}
