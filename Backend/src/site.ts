import type pg from "pg";

export type MenuItem = { id: string; name: string; price: number | null; unit: string | null; image: string | null };

export type Category = {
  id: string;
  title: string;
  description: string;
  icon: string;
  badge: { image: string; label: string } | null;
  items: MenuItem[];
};

export type SiteData = {
  categories: Category[];
  highlights: MenuItem[];
  mainOffer: {
    item: string;
    price: number;
    badge: string;
    schedule: string;
    scheduleShort: string;
    days: string[];
    condition: string;
    ctaLabel: string;
    categoryId: string | null;
  } | null;
  studentOffer: { item: string; price: number; audience: string } | null;
};

type ItemRow = {
  id: string;
  category_id: string;
  name: string;
  price: string | null; // pg returns numeric as a string
  unit: string | null;
  image: string | null;
  highlight_order: number | null;
};

const toItem = (row: ItemRow): MenuItem => ({
  id: row.id,
  name: row.name,
  price: row.price === null ? null : Number(row.price),
  unit: row.unit,
  image: row.image,
});

/** Everything the public website shows from the database: live categories, available items, active offers. */
export async function getSiteData(pool: pg.Pool): Promise<SiteData> {
  const [categories, items, offers] = await Promise.all([
    pool.query("SELECT * FROM categories WHERE is_active ORDER BY sort_order, id"),
    pool.query<ItemRow>(
      `SELECT i.* FROM menu_items i JOIN categories c ON c.id = i.category_id
       WHERE i.is_available AND c.is_active ORDER BY i.sort_order, i.id`,
    ),
    pool.query("SELECT * FROM offers WHERE is_active"),
  ]);

  const main = offers.rows.find((row) => row.kind === "main");
  const student = offers.rows.find((row) => row.kind === "student");

  return {
    categories: categories.rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      icon: row.icon,
      badge: row.badge_image ? { image: row.badge_image, label: row.badge_label } : null,
      items: items.rows.filter((item) => item.category_id === row.id).map(toItem),
    })),
    highlights: items.rows
      .filter((item) => item.highlight_order !== null)
      .sort((a, b) => a.highlight_order! - b.highlight_order!)
      .map(toItem),
    mainOffer: main
      ? {
          item: main.item,
          price: Number(main.price),
          badge: main.badge,
          schedule: main.schedule,
          scheduleShort: main.schedule_short,
          days: main.days,
          condition: main.condition,
          ctaLabel: main.cta_label,
          categoryId: main.category_id,
        }
      : null,
    studentOffer: student ? { item: student.item, price: Number(student.price), audience: student.audience } : null,
  };
}
