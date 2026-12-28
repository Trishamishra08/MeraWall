import { Link } from 'react-router-dom';
import { BannerSlider } from '@merawall/client';
import billboard from '../assets/slide-billboard.jpg';
import banner from '../assets/slide-banner.jpg';
import painting from '../assets/slide-painting.jpg';

const SLIDES = [
  { to: '/walls', image: billboard, label: 'Outdoor Advertising', title: ['Put Your Brand', 'on the Right Wall'], text: 'Find a wall and ask for its price.', button: 'Find Walls' },
  { to: '/walls?adMedium=PAINTING', image: painting, label: 'Wall Painting', title: ['Paint Your Brand', 'on a Wall'], text: 'Walls that are ready for painting.', button: 'See Walls' },
  { to: '/walls?adMedium=BANNER', image: banner, label: 'Banners', title: ['Hang Your Banner', 'on a Main Road'], text: 'Highways and markets too.', button: 'See Walls' },
];

/** The pictures are light on the left, where the words are. Sizes in cqw = 1% of the banner width. */
const Slide = ({ to, image, label, title, text, button }) => (
  <Link to={to} className="relative block aspect-[30/17] [container-type:inline-size]">
    <img src={image} alt="" width="1200" height="680" draggable="false" className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-y-0 left-[5.5cqw] flex w-[50cqw] flex-col items-start justify-center pb-[3cqw]">
      <p className="text-[3cqw] font-medium text-brand">{label}</p>
      <h2 className="mt-[1cqw] whitespace-nowrap text-[5.1cqw] font-semibold leading-[1.25] tracking-tight">{title[0]}<br />{title[1]}</h2>
      <p className="mt-[1.4cqw] w-[40cqw] text-[3cqw] leading-[1.4] text-[#3E4157]">{text}</p>
      <span className="mt-[3cqw] rounded-[2.4cqw] bg-brand px-[4cqw] py-[2.4cqw] text-[3.2cqw] font-semibold leading-none text-white">{button}</span>
    </div>
  </Link>
);

export const HomeBanner = () => (
  <div className="overflow-hidden rounded-2xl">
    <BannerSlider dots="bottom-0.5" dot="bg-brand" slides={SLIDES.map((s) => <Slide key={s.label} {...s} />)} />
  </div>
);
