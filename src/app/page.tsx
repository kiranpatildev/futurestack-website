import { pageMetadata, siteTitle, siteDescription } from '@/lib/seo';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Eyebrow, Principles, SolutionList } from '@/components/editorial';
import { ContactBand } from '@/components/site-footer';
import { BrandIntro } from '@/components/intro/brand-intro';
import { BrandMark } from '@/components/brand';
import { PortfolioStack, ProductChapters } from './portfolio-stack';
import { StackScene } from './stack-scene';
import { StackPlayer } from './stack-player';
import './home.css';

export const metadata = pageMetadata('/', siteTitle, siteDescription);

export default function Home() {
  const intro = process.env.NEXT_PUBLIC_INTRO !== 'off';
  return <>
    <div className="light-story">
      <StackPlayer />
      <div className="light-stage" aria-hidden="true">
        <canvas />
        <div className="light-progress" />
        <output hidden />
      </div>
      <PortfolioStack intro={intro} />
      <div className="light-network" aria-hidden="true" />
      <div className="shell light-connect">
        <div className="hero-photo light-photo" data-anchor>
          <Image src="/images/futurestack-architecture.webp" alt="" fill sizes="(max-width: 1600px) 90vw, 1424px" />
          <p className="photo-message"><span>Progress</span> <span>takes shape</span><b>.</b></p>
        </div>
      </div>
      <ProductChapters />
      <section id="solutions" className="shell light-enterprise">
        <div>
          <Eyebrow>Enterprise solutions</Eyebrow>
          <h2 className="section-title">Software built around your work.</h2>
          <p className="section-description">Custom software, AI and digital infrastructure for organisations across industries.</p>
        </div>
        <div data-anchor><StackScene index={6}/>
          <div className="light-nodes"><span>Applications</span><span>APIs &amp; integrations</span><span>Data &amp; cloud</span></div>
        </div>
        <SolutionList />
        <a className="button button-primary" href="/solutions/">Explore enterprise solutions <ArrowUpRight size={16} /></a>
      </section>
      <div className="light-work" data-anchor><Principles reveal /></div>
      <div className="light-signature" data-anchor aria-hidden="true"><div><BrandMark />FutureStack</div></div>
      <ContactBand />
    </div>
    {intro && <BrandIntro />}
  </>;
}
