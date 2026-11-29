import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScrollHero, { VoxelLeaves } from '../components/home/ScrollHero';
import WorldBiomes from '../components/home/WorldBiomes';
import PerksPrizes from '../components/home/PerksPrizes';
import ScheduleMinecart from '../components/home/ScheduleMinecart';
import RuleBookSection from '../components/home/RuleBookSection';

export default function Home() {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#060812] text-white">
      <Navbar />
      <main>
        <VoxelLeaves>
          <ScrollHero />
        </VoxelLeaves>
        <WorldBiomes />
        <RuleBookSection />
        <PerksPrizes />
        <ScheduleMinecart />
      </main>
      <Footer />
    </div>
  );
}
