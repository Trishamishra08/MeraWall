import { useState } from 'react';

/**
 * Top of an app's home page: messages that take turns, starting with the greeting. `messages`: [{ title, text }].
 * Each one stays for the length of its animation (greeting-turn in styles.css); without motion the greeting just stays.
 */
export function Greeting({ messages }) {
  const [turn, setTurn] = useState(0);
  const { title, text } = messages[turn % messages.length];
  return (
    <div className="mb-2 h-[42px] overflow-hidden">
      <h1 className="sr-only">{messages[0].title}</h1>
      <div key={turn} aria-hidden="true" onAnimationEnd={() => setTurn(turn + 1)} className="greeting-turn">
        <p className="truncate text-[17px] font-semibold leading-[23px]">{title}</p>
        <p className="mt-0.5 truncate text-[11px] leading-[17px] text-ink-soft">{text}</p>
      </div>
    </div>
  );
}
