import { BadgeCheck, House, IndianRupee } from 'lucide-react';
import { PhotoBanner, OWNER_PICTURES } from '@merawall/client';

export const WelcomeBanner = () => <PhotoBanner picture="ownerWelcome" builtIn={OWNER_PICTURES} text="o.welcome" icons={[House, BadgeCheck, IndianRupee]} />;
