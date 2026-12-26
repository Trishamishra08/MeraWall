import { Link } from 'react-router-dom';
import { buttonClass } from '@merawall/ui';
import { Page } from '../layout/Page.jsx';

export const NotFoundPage = () => (
  <Page title="Page not found" text="This page does not exist or has moved."><Link to="/" className={buttonClass()}>Go to Home</Link></Page>
);
