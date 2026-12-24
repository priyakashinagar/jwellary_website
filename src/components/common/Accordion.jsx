import { useState } from "react";
import { PlusIcon } from "./Icons";

export function Accordion({ items, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.title} className={`accordion__item${open === i ? " is-open" : ""}`}>
          <button className="accordion__head" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {it.title}
            <PlusIcon size={16} />
          </button>
          <div className="accordion__body">
            <div>{it.content}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
