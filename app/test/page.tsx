import { prisma } from "@/lib/prisma";

export default async function TestPage() {
  // 创建一个测试用户（如果不存在）
  const user = await prisma.user.upsert({
    where: { email: "simon@test.com" },
    update: {},
    create: { email: "simon@test.com" },
  });

  // 创建一个测试 Collection
  const collection = await prisma.collection.upsert({
    where: { id: "test-collection" },
    update: {},
    create: {
      id: "test-collection",
      userId: user.id,
      name: "Conrad Hotels",
      mode: "log",
      fieldSchema: [
        { key: "hotelName", label: "酒店名", type: "text" },
        { key: "city", label: "城市", type: "text" },
        { key: "rating", label: "评分", type: "rating" },
      ],
    },
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">数据库连通性测试</h1>
      <pre className="mt-4 bg-[var(--surface)] p-4 rounded text-sm">
        {JSON.stringify(collection, null, 2)}
      </pre>
    </div>
  );
}