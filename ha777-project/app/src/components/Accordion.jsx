import { useRef, useState } from 'react';

/**
 * FAQ Accordion — ek time pe ek item khulta hai
 */
export default function Accordion({ items }) {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (i) => setOpenIndex((prev) => (prev === i ? null : i));

  return (
    <div className="accordion">
      {items.map((item, i) => (
        <AccordionItem
          key={item.q}
          question={item.q}
          answer={item.a}
          open={openIndex === i}
          onToggle={() => toggle(i)}
        />
      ))}
    </div>
  );
}

function AccordionItem({ question, answer, open, onToggle }) {
  const bodyRef = useRef(null);

  return (
    <div className={'accordion-item' + (open ? ' open' : '')}>
      <button
        type="button"
        className="accordion-head"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span>{question}</span>
        <span className="acc-icon" aria-hidden="true" />
      </button>

      <div
        className="accordion-body"
        ref={bodyRef}
        style={{ maxHeight: open ? bodyRef.current?.scrollHeight + 'px' : 0 }}
      >
        <p>{answer}</p>
      </div>
    </div>
  );
}
