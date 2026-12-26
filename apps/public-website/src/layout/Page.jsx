import { Skyline } from '@merawall/ui';

export function Meta({ title, description }) {
  return (
    <>
      <title>{title === 'Mera Wall' ? 'Mera Wall | Ad. Jo De Aapko Kamai' : `${title} | Mera Wall`}</title>
      <meta name="description" content={description} />
    </>
  );
}

export const Container = ({ className = '', ...rest }) => <div className={`mx-auto w-full max-w-[1240px] px-3 md:px-6 xl:px-0 ${className}`} {...rest} />;

export function Page({ title, text, children }) {
  return (
    <>
      <Meta title={title} description={text} />
      <div className="relative overflow-hidden border-b border-cream-line bg-cream-deep">
        <Skyline align="xMaxYMax" className="absolute bottom-0 right-0 h-14 w-3/5 opacity-60 [mask-image:linear-gradient(to_right,transparent,#000_70%)] md:h-20" />
        <Container className="relative py-5 md:py-6">
          <h1 className="font-heading text-[22px] font-semibold text-brand-dark md:text-[28px]">{title}</h1>
          <p className="mt-1 max-w-xl text-xs text-ink-soft md:text-sm">{text}</p>
        </Container>
      </div>
      <Container className="space-y-8 py-5 md:space-y-9 md:py-7">{children}</Container>
    </>
  );
}
