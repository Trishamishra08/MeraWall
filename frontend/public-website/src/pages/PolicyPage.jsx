import { useParams } from 'react-router-dom';
import { formatDate, useContent } from '@merawall/client';
import { Spinner } from '@merawall/ui';
import { Page } from '../layout/Page.jsx';
import { NotFoundPage } from './NotFoundPage.jsx';

/** A policy from Website and Apps. */
export function PolicyPage() {
  const { id } = useParams();
  const { policies, loaded } = useContent();
  const policy = policies.find((p) => p.id === id);
  if (!policy) return loaded ? <NotFoundPage /> : <div className="pt-28"><Spinner /></div>;
  return (
    <Page title={policy.title} text={`Last changed on ${formatDate(policy.updated)}`}>
      <p className="max-w-3xl whitespace-pre-line text-[13px] leading-relaxed md:text-base">{policy.text}</p>
    </Page>
  );
}
