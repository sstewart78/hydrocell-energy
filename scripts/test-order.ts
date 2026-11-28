/**
 * Development-only integration test.
 * Creates one real order in the LOCAL Hydrocell database.
 */

async function main() {
  // Prevent accidental changes to production data.
  const host = process.env.DB_HOST;
  const database = process.env.DB_NAME;

  if (
    !["localhost", "127.0.0.1"].includes(host ?? "") || database !== 'hydrocell'
  ) {
    throw new Error(
      "Order test must use the local database."
    );
  }
  
  const { createOrder } = await import(
    "../app/lib/services/orders"
  );

  const { closeDb } = await import(
    "../app/lib/db"
  )

  try {
    console.log("Creating Hydrocell test order...")

    const result = await createOrder({
      customerId: 1,
      items: [
        {
          productId: 1,
          quantity: 999999,
        }
      ]
    });

    console.log("Order created successfully!");
    console.log(result);

  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  console.error("Order test failed", error);
  process.exitCode = 1;
})


