export function Card({ as: Tag = 'div', className = '', ...rest }) {
  return <Tag className={`rounded-xl border border-cream-line bg-cream-card shadow-card ${className}`} {...rest} />;
}
