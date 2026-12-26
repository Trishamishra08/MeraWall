import { useContent } from './content.jsx';
import logo from './assets/logo.png';

/** The logo set in the website content, or the built-in one. */
export const Logo = ({ className = '', ...rest }) => <img src={useContent()?.logo || logo} alt="Mera Wall. Ad. Jo De Aapko Kamai" className={`object-contain ${className}`} {...rest} />;
