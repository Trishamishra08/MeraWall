import { IndianRupee, Megaphone, Search } from 'lucide-react';
import { PhotoBanner } from '@merawall/client';
import image from '../assets/login-brand.jpg';

const POINTS = [
  { icon: Search, text: 'Find a Wall' },
  { icon: IndianRupee, text: 'Get the Price' },
  { icon: Megaphone, text: 'Go Live' },
];

export const BrandBanner = () => <PhotoBanner image={image} label="For Brands & Businesses" title={['Your Brand,', 'On Every Road']} points={POINTS} />;
