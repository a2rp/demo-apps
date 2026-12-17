import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

const Home = lazy(() => import("./pages/home/index"));
const NotFound = lazy(() => import("./pages/notFound/index"));

const AppRoutes = () => {
    return (
        <Suspense
            fallback={
                <div className="route-loading" role="status">
                    Loading page...
                </div>
            }
        >
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
};

export default AppRoutes;
