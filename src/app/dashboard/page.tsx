import Link from "next/link";

export default function PosDashboard() {
  const cards = [
    {
      title: "สินค้า / Products",
      desc: "จัดการรายการสินค้า ราคา และสต็อก",
      href: "/products",
      emoji: "📦",
    },
    {
      title: "หมวดหมู่ / Categories",
      desc: "จัดการหมวดหมู่สินค้าและการจัดกลุ่ม",
      href: "/categories",
      emoji: "🏷️",
    },
  ];

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-gray-900">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-blue-300"
          >
            <div className="mb-4 text-4xl">{card.emoji}</div>
            <h2 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600">
              {card.title}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
