import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export default function MainLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="site flex flex-1 flex-col">
            <Navbar />
            {children}
            <Footer />
        </div>
    );
}
