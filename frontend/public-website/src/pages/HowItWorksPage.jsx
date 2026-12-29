import { Link } from 'react-router-dom';
import { useText } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';
import { Steps } from '../components/Steps.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

export function HowItWorksPage() {
  const t = useText();
  return (
    <Page title={t('w.how.title')} text={t('w.how.text')}>
      <Reveal className="space-y-3 md:space-y-5"><SectionTitle>{t('w.how.owners')}</SectionTitle><Steps /><p className="text-center"><Link to="/register" className={buttonClass()}>{t('w.register.title')}</Link></p></Reveal>
      <Reveal className="space-y-3 md:space-y-5">
        <SectionTitle>{t('w.how.advertisers')}</SectionTitle>
        <ol className="stagger grid gap-2.5 md:grid-cols-3 md:gap-5">{[1, 2, 3].map((n) => <Card as="li" key={n} className="p-4 md:p-6"><h3 className="text-[13px] font-semibold md:text-base">{n}. {t(`w.advStep${n}.title`)}</h3><p className="mt-1 text-[11px] text-ink-soft md:text-sm">{t(`w.advStep${n}.text`)}</p></Card>)}</ol>
        <p className="text-center"><Link to="/available-walls" className={buttonClass('outline')}>{t('w.brands.button')}</Link></p>
      </Reveal>
    </Page>
  );
}
