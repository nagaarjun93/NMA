import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="container py-5 my-md-5 text-center animate-fade-in">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="p-4 p-md-5 rounded-4 shadow-sm bg-white border border-light">
            <div className="d-inline-flex bg-danger bg-opacity-10 text-danger p-4 rounded-circle mb-4">
              <i className="bi bi-exclamation-triangle fs-1"></i>
            </div>
            
            <h1 className="fw-extrabold display-4 mb-2 text-dark" style={{ letterSpacing: '-1px' }}>404</h1>
            <h4 className="fw-bold mb-3 text-secondary">Page Not Found</h4>
            
            <p className="text-muted mb-5">
              The page you are looking for does not exist or may have been moved. If you are signed in, check your navbar route options or return back home.
            </p>
            
            <div className="d-flex flex-column flex-sm-row justify-content-center gap-3">
              <button 
                onClick={() => navigate(-1)} 
                className="btn btn-outline-secondary rounded-pill px-4 py-3 fw-bold"
              >
                <i className="bi bi-arrow-left me-1"></i> Go Back
              </button>
              
              <button 
                onClick={() => navigate('/')} 
                className="btn btn-primary rounded-pill px-4 py-3 fw-bold"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
              >
                <i className="bi bi-house me-1"></i> Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
