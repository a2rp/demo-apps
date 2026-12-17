import AppRoutes from "./AppRoutes";
import Footer from "./components/footer";
import Header from "./components/header";
import { Toaster } from "sonner";

const App = () => {
    return (
        <div className="app-shell">
            <Header />
            <main className="app-main">
                <AppRoutes />
            </main>
            <Footer />
            <Toaster closeButton duration={3500} position="top-right" richColors theme="dark" />
        </div>
    );
};

export default App;
