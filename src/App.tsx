import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RootLayout } from './components/layout/RootLayout';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Services from './pages/Services/Services';
import HowItWorks from './pages/HowItWorks/HowItWorks';
import Enquiry from './pages/Enquiry/Enquiry';
import NotFound from './pages/NotFound/NotFound';
import { lazy, Suspense } from 'react';

const DesignSystem = import.meta.env.DEV ? lazy(() => import('./pages/DesignSystem/DesignSystem')) : null;

export default function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
                <Route element={<RootLayout />}>
                    <Route index element={<Home />} />
                    <Route path="about" element={<About />} />
                    <Route path="services" element={<Services />} />
                    <Route path="how-it-works" element={<HowItWorks />} />
                    <Route path="enquiry" element={<Enquiry />} />
                    <Route path="contact" element={<Navigate to="/enquiry" replace />} />
                    {DesignSystem && (
                        <Route
                            path="design-system"
                            element={
                                <Suspense fallback={null}>
                                    <DesignSystem />
                                </Suspense>
                            }
                        />
                    )}
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
