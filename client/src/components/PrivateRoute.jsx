import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
    // Simple mock of authentication. In a real app, this would check a token or context.
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    return isLoggedIn ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
