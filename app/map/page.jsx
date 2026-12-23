import Navbar from "../../components/Navbar";
import Atlas3D from "../../components/Atlas3D";
import Footer from "../../components/Footer";

export const metadata = { title: "Map — Aimagly", description: "Explore Mongolia’s aimags in 3D with relief, greenness and risk layers." };

export default function MapPage() {
  return (
    <div style={{ backgroundImage: "url(/topo.svg)", backgroundSize: "cover" }}>
      <Navbar />
      <Atlas3D />
      <Footer />
    </div>
  );
}
