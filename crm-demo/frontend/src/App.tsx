import AppRoutes from "./AppRoutes";
import Footer from "./components/footer";
import Header from "./components/header";

const App = () => {
    return (
        <div className="app-shell">
            <Header />
            <main className="app-main">
                <AppRoutes />
            </main>
            <Footer />
        </div>
    );
};

export default App;
