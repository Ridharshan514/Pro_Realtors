import CinematicNav from "@/components/CinematicNav";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";

const PageLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-white min-h-screen">
      <CinematicNav />
      <main>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PageLayout;
