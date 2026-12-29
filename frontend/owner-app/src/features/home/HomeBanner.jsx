import { Link } from 'react-router-dom';
import { BannerSlider, WallBanner, usePicture, useText, OWNER_PICTURES } from '@merawall/client';

/** The picture is plain sky on the left, where the words are. Sizes in cqw = 1% of the banner width. */
function EarnBanner() {
  const t = useText();
  return (
  <Link to="/walls/new" className="relative block aspect-[2/1] [container-type:inline-size]">
    <img src={usePicture()('ownerHome', OWNER_PICTURES)} alt="" width="1200" height="600" draggable="false" className="absolute inset-0 size-full object-cover" />
    <div className="absolute left-[4.5cqw] top-[5cqw] flex w-[40cqw] flex-col items-start">
      <p className="text-[2.9cqw] font-medium text-brand">{t('o.banner.label')}</p>
      <h2 className="mt-[0.8cqw] whitespace-nowrap font-heading text-[5.4cqw] font-semibold leading-[1.18] text-ink">{t('o.banner.line1')}<br /><span className="font-bold text-[#7A1230]">{t('o.banner.line2')}</span></h2>
      <p className="mt-[1.4cqw] w-[35cqw] text-[2.9cqw] font-medium leading-[1.4] text-ink">{t('o.banner.text')}</p>
      <span className="mt-[2.4cqw] rounded-full bg-[#7A1230] px-[3.6cqw] py-[1.9cqw] text-[2.9cqw] font-semibold leading-none text-white">{t('o.banner.button')}</span>
    </div>
  </Link>
  );
}

export const HomeBanner = () => (
  <div className="mx-3 overflow-hidden rounded-2xl shadow-card">
    <BannerSlider dots="bottom-0" dot="bg-brand" slides={[<EarnBanner key="earn" />, <WallBanner key="space" to="/walls/new" />]} />
  </div>
);
