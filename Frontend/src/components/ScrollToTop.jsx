import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        // Temporarily disable CSS smooth scrolling for instant top jump on page switch
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo({ top: 0, behavior: 'instant' });
        
        // Re-enable smooth scrolling after the jump
        const timeout = setTimeout(() => {
            document.documentElement.style.scrollBehavior = 'smooth';
        }, 100);

        return () => clearTimeout(timeout);
    }, [pathname]);

    return null;
};

export default ScrollToTop;
