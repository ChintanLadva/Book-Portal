import React, { createContext, useContext, useState, useEffect } from 'react';

const ModeContext = createContext();

export const ModeProvider = ({ children }) => {
    const [mode, setMode] = useState(() => {
        return localStorage.getItem('bookportal_mode') || 'read';
    });

    useEffect(() => {
        localStorage.setItem('bookportal_mode', mode);
        // Update document attribute for CSS theming
        document.documentElement.setAttribute('data-mode', mode);
    }, [mode]);

    const toggleMode = () => {
        setMode(prev => prev === 'read' ? 'store' : 'read');
    };

    const switchToRead = () => setMode('read');
    const switchToStore = () => setMode('store');
    const isStoreMode = mode === 'store';
    const isReadMode = mode === 'read';

    return (
        <ModeContext.Provider value={{ mode, setMode, toggleMode, switchToRead, switchToStore, isStoreMode, isReadMode }}>
            {children}
        </ModeContext.Provider>
    );
};

export const useMode = () => {
    const context = useContext(ModeContext);
    if (!context) {
        throw new Error('useMode must be used within a ModeProvider');
    }
    return context;
};
