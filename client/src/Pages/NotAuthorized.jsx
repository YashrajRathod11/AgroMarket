// src/Pages/NotAuthorized.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotAuthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="not-authorized-container">
      <div className="not-authorized-card">
        <h1 className="not-authorized-title">403 - Access Denied</h1>
        <p className="not-authorized-message">
          Sorry, you don't have permission to view this page.
        </p>
        <button
          className="not-authorized-button"
          onClick={() => navigate('/')}
        >
          Go to Home
        </button>
      </div>
    </div>
  );
};

export default NotAuthorized;
