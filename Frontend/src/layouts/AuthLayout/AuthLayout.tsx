import React from 'react';
import './AuthLayout.css';

interface AuthLayoutProps {
    children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    return (
        <div className="auth-container">
            
            <div className="buttons-container">
                <button className="github-btn">github</button>
                <button className="lang-btn">EN</button>
            </div>
            
            <main className="auth-content">
                {children}
            </main>
            
        </div>
    );
};

export default AuthLayout;