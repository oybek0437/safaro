import { Hero } from "@/components/home/Hero";
import {
  DishesSection,
  FoodStreetsSection,
  LandmarksSection,
  ModernSection,
  PromoSection,
  ToolsSection,
} from "@/components/home/Sections";
import { CentralAsiaSection } from "@/components/home/CentralAsiaSection";
import { PeopleSection } from "@/components/home/PeopleSection";
import { TripFinder } from "@/components/home/TripFinder";
import { Top10Section } from "@/components/home/Top10Section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TripFinder />
      <LandmarksSection />
      <PromoSection />
      <DishesSection />
      <FoodStreetsSection />
      <ModernSection />
      <Top10Section />
      <PeopleSection />
      <CentralAsiaSection />
      <ToolsSection />
    </>
  );
}
