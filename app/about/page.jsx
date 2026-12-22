import Navbar from "../../components/Navbar";
import AboutFeedback from "../../components/AboutFeedback";
import Footer from "../../components/Footer";

export const metadata = { title: "About & Feedback — Aimagly", description: "Aimagly’s mission, who it is for, Sentinel-2 attribution, and how to send feedback." };

export default function About() {
  return (
    <div style={{ backgroundImage: "url(/topo.svg)", backgroundSize: "cover" }}>
      <Navbar />
      <AboutFeedback />
      <Footer />
    </div>
  );
}
