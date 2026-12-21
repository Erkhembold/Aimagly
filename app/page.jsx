import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Showcase from "../components/Showcase";
import FeatureCarousel from "../components/FeatureCarousel";
import AimagSpotlight from "../components/AimagSpotlight";
import SubjectPreview from "../components/SubjectPreview";

export default function Home() {
  return (
    <main>
      <Hero />
      <div id="explore" style={{ backgroundImage: "url(/topo.svg)", backgroundSize: "cover" }}>
        <Navbar />
        <Showcase />
        <FeatureCarousel />
        <AimagSpotlight />
        <SubjectPreview />
      </div>
    </main>
  );
}
