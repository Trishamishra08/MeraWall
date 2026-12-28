import { useContent } from './content.jsx';
import logo from './assets/logo.png';
import light from './assets/logo-light.png';

/** The logo set in the website content, or the built-in one. `onDark`: the built-in one with white letters, for dark photos. */
export const Logo = ({ className = '', onDark = false, ...rest }) => <img src={useContent()?.logo || (onDark ? light : logo)} alt="Mera Wall. Ad. Jo De Aapko Kamai" className={`object-contain ${className}`} {...rest} />;
