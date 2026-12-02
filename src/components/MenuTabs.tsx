"use client";

import Image from "next/image";
import { useId, useState } from "react";

export type Dish = { id: string; name: string; desc?: string | null; price?: string | null; tags?: string[] };
export type MenuTab = {
  id: string;
  label: string;
  dishes: Dish[];
  photo: { src: string; alt: string; width: number; height: number };
  note?: string | null;
};

export default function MenuTabs({ tabs: courses }: { tabs: MenuTab[] }) {
  const [active, setActive] = useState(courses[0]?.id);
  const base = useId();
  const course = courses.find((c) => c.id === active) ?? courses[0];

  function onKey(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + courses.length) % courses.length;
    setActive(courses[next].id);
    document.getElementById(`${base}-tab-${courses[next].id}`)?.focus();
  }

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Časti jedálneho lístka">
        {courses.map((c, i) => (
          <button
            key={c.id}
            id={`${base}-tab-${c.id}`}
            className="tab"
            role="tab"
            type="button"
            aria-selected={c.id === active}
            aria-controls={`${base}-panel`}
            tabIndex={c.id === active ? 0 : -1}
            onClick={() => setActive(c.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div
        className="menu-panel"
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${course.id}`}
      >
        <ul className="dishes">
          {course.dishes.map((d) => (
            <li className="dish" key={d.id}>
              <span className="dish-name">
                {d.name}
                {d.tags?.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </span>
              {d.price && <span className="dish-price">{d.price} €</span>}
              {d.desc && <p className="dish-desc">{d.desc}</p>}
            </li>
          ))}
        </ul>

        <aside className="menu-aside">
          <div className="photo">
            <Image
              key={course.photo.src}
              src={course.photo.src}
              alt={course.photo.alt}
              width={course.photo.width}
              height={course.photo.height}
              sizes="380px"
            />
          </div>
          {course.note && (
            <p className="serif" style={{ fontSize: 16 }}>
              {course.note}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
