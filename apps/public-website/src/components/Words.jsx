/** Words that come up one after another. `start`: the place of the first word in the order, when a title has several lines. */
export const Words = ({ text, start = 0 }) => text.split(' ').map((word, i) => (
  <span key={`${word}-${i}`}>
    {i > 0 && ' '}
    <span className="word"><span style={{ '--i': start + i }}>{word}</span></span>
  </span>
));
