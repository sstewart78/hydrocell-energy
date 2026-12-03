
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/app/lib/services/order-queries";

type Props = {
  params: Promise<{ id: string }>;
};

function money(value: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value));
}

async function OrderDetails({ params }: Props) {
  const { id } = await params;
  const orderId = Number(id);

  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    notFound();
  }

  const order = await getOrderById(orderId);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/orders"
          className="text-sm text-cyan-400 hover:underline"
        >
          ← Back to orders
        </Link>

        <div className="mt-5 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">
            Order #{String(order.id).padStart(4, "0")}
          </h1>

          <span className="rounded-lg bg-slate-800 px-4 py-2 capitalize">
            {order.status}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-slate-800 p-6">
          <h2 className="mb-4 text-lg font-semibold">
            Customer
          </h2>
          <p>{order.customerName}</p>
          <p className="text-slate-400">
            {order.customerEmail}
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 p-6">
          <h2 className="mb-4 text-lg font-semibold">
            Order Summary
          </h2>
          <p className="capitalize">
            Status: {order.status}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {money(order.total)}
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-slate-800 p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Purchased Products
        </h2>

        <div className="divide-y divide-slate-800">
          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex justify-between gap-4 py-4"
            >
              <div>
                <p className="font-medium">
                  {item.productName}
                </p>
                <p className="text-sm text-slate-400">
                  {item.sku} · Qty: {item.quantity}
                </p>
              </div>

              <p className="whitespace-nowrap">
                {money(item.unitPrice)}
                <span className="ml-1 text-xs text-slate-400">
                  each
                </span>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-slate-700 pt-5 text-right">
          <span className="mr-4 text-slate-400">
            Order Total
          </span>
          <span className="text-xl font-semibold">
            {money(order.total)}
          </span>
        </div>
      </section>
    </div>
  );
}

export default function OrderPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading order details...</p>}>
      <OrderDetails params={params} />
    </Suspense>
  );
}