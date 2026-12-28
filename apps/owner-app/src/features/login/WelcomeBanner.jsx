import { BadgeCheck, House, IndianRupee } from 'lucide-react';
import { PhotoBanner } from '@merawall/client';
import image from '../../assets/login-welcome.jpg';

const POINTS = [
  { icon: House, text: 'Register Your Wall' },
  { icon: BadgeCheck, text: 'We Verify It' },
  { icon: IndianRupee, text: 'Earn Rent' },
];

export const WelcomeBanner = () => <PhotoBanner image={image} label="Welcome to Mera Wall" title={['Your Wall,', 'Your Income']} points={POINTS} />;
