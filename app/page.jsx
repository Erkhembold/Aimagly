import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Showcase from "../components/Showcase";
import AimagSpotlight from "../components/AimagSpotlight";
import FeatureCarousel from "../components/FeatureCarousel";

export default function Home() {
  return (
    <main>
      <Hero />
      <div id="explore" style={{ backgroundImage: "url(/topo.svg)", backgroundSize: "cover" }}>
        <Navbar />
        <Showcase />
        <AimagSpotlight />
        <FeatureCarousel />
      </div>
    </main>
  );
}
