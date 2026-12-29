import { useLocation } from 'react-router-dom';
import { Words } from '../components/Words.jsx';
import { usePicture, SITE_PICTURES } from '@merawall/client';

const PICTURES = { '/how-it-works': 'howItWorks', '/about': 'about', '/available-walls': 'available', '/booked-walls': 'booked', '/advertisers': 'advertisers', '/news': 'news', '/register': 'register', '/contact': 'contact', '/faqs': 'faqs' };

export function Meta({ title, description }) {
  return (
    <>
      <title>{title === 'Mera Wall' ? 'Mera Wall | Ad. Jo De Aapko Kamai' : `${title} | Mera Wall`}</title>
      <meta name="description" content={description} />
    </>
  );
}

export const Container = ({ className = '', ...rest }) => <div className={`w-full px-3 md:px-6 ${className}`} {...rest} />;

export function Page({ title, text, children }) {
  const { pathname } = useLocation();
  const key = pathname.startsWith('/policies/') ? 'policies' : PICTURES[pathname.replace(/\/$/, '')] ?? 'howItWorks';
  const picture = usePicture()(key, SITE_PICTURES);
  return (
    <>
      <Meta title={title} description={text} />
      <div className="relative -mt-[var(--header)] overflow-hidden bg-[#1c1614] text-white">
        <img src={picture} alt="" className="drift absolute inset-0 size-full object-cover object-[50%_62%]" />
        <div className="absolute inset-0 bg-black/40 bg-[linear-gradient(90deg,rgb(0_0_0/0.72),rgb(0_0_0/0.4)_45%,transparent_80%),linear-gradient(180deg,rgb(0_0_0/0.45),transparent_50%)] md:bg-transparent" />
        <Container className="relative pb-8 pt-[calc(var(--header)+36px)] md:pb-14 md:pt-[calc(var(--header)+72px)]">
          <h1 className="font-heading text-2xl font-semibold leading-[1.3] tracking-tight md:text-[38px]"><Words text={title} /></h1>
          <span className="line mt-2 block h-[3px] w-14 rounded-full bg-[#F2B04A]" aria-hidden="true" />
          <p className="fade-up mt-3 max-w-xl text-xs text-white/90 [animation-delay:400ms] md:text-sm">{text}</p>
        </Container>
      </div>
      <Container className="space-y-8 py-5 md:space-y-9 md:py-7">{children}</Container>
    </>
  );
}
