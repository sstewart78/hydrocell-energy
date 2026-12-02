
import { Suspense } from "react";
import Link from "next/link";
import { getOrders } from "@/app/lib/services/order-queries";

function formatCurrency(value: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value));
}

async function OrdersTable() {
  const orders = await getOrders();

  if (orders.length === 0) {
    return (
      <p className="rounded-lg border border-slate-800 p-8 text-slate-400">
        No orders have been placed yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900 text-slate-400">
          <tr>
            <th className="p-4">Order</th>
            <th className="p-4">Customer</th>
            <th className="p-4">Total</th>
            <th className="p-4">Status</th>
            <th className="p-4">Date</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              className="border-t border-slate-800 hover:bg-slate-900"
            >
              <td className="p-4">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="font-medium text-cyan-400 hover:underline"
                >
                  HC-{String(order.id).padStart(4, "0")}
                </Link>
              </td>

              <td className="p-4">{order.customerName}</td>
              <td className="p-4">
                {formatCurrency(order.total)}
              </td>
              <td className="p-4 capitalize">
                {order.status}
              </td>
              <td className="p-4 text-slate-400">
                {order.createdAt.toLocaleDateString("en-US", {
                  timeZone: "UTC",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">
          Order Management
        </h1>
        <p className="mt-2 text-slate-400">
          Orders retrieved directly from Hydrocell MySQL.
        </p>
      </div>

      <Suspense fallback={<p>Loading orders...</p>}>
        <OrdersTable />
      </Suspense>
    </section>
  );
}