import { Link } from 'react-router-dom';
import { BannerSlider, usePicture, useText, ADVERTISER_PICTURES } from '@merawall/client';

const SLIDES = [
  { to: '/walls', picture: 'advSlide1', text: 'a.slide1' }, { to: '/walls?adMedium=PAINTING', picture: 'advSlide2', text: 'a.slide2' }, { to: '/walls?adMedium=BANNER', picture: 'advSlide3', text: 'a.slide3' },
];

/** The pictures are light on the left, where the words are. Sizes in cqw = 1% of the banner width. */
function Slide({ to, picture, text }) {
  const t = useText();
  return (
  <Link to={to} className="relative block aspect-[30/17] [container-type:inline-size]">
    <img src={usePicture()(picture, ADVERTISER_PICTURES)} alt="" width="1200" height="680" draggable="false" className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-y-0 left-[5.5cqw] flex w-[50cqw] flex-col items-start justify-center pb-[3cqw]">
      <p className="text-[3cqw] font-medium text-brand">{t(`${text}.label`)}</p>
      <h2 className="mt-[1cqw] whitespace-nowrap font-heading text-[5.1cqw] font-semibold leading-[1.25] tracking-tight">{t(`${text}.line1`)}<br />{t(`${text}.line2`)}</h2>
      <p className="mt-[1.4cqw] w-[40cqw] text-[3cqw] leading-[1.4] text-[#3E4157]">{t(`${text}.text`)}</p>
      <span className="mt-[3cqw] rounded-[2.4cqw] bg-brand px-[4cqw] py-[2.4cqw] text-[3.2cqw] font-semibold leading-none text-white">{t(`${text}.button`)}</span>
    </div>
  </Link>
  );
}

export const HomeBanner = () => (
  <div className="overflow-hidden rounded-2xl">
    <BannerSlider dots="bottom-0.5" dot="bg-brand" slides={SLIDES.map((s) => <Slide key={s.picture} {...s} />)} />
  </div>
);
