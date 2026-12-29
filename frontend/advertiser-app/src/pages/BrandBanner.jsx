import { IndianRupee, Megaphone, Search } from 'lucide-react';
import { PhotoBanner, ADVERTISER_PICTURES } from '@merawall/client';

export const BrandBanner = () => <PhotoBanner picture="advLogin" builtIn={ADVERTISER_PICTURES} text="a.welcome" icons={[Search, IndianRupee, Megaphone]} />;
