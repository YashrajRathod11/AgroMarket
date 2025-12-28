import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next"; // Import the useTranslation hook

function Sidebar() {
  const navigate = useNavigate();
  const { t } = useTranslation(); // Get the translation function from i18next

  // Get the role from localStorage
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    // Remove token and role from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <>
      <nav className="pc-sidebar">
        <div className="navbar-wrapper">
          <div className="m-header justify-content-center">
            <Link to={"/SellerDashboard"} className="b-brand text-primary">
              <img
                src={`${import.meta.env.BASE_URL}assets/images/logo.png`}
                width={"175px"}
                className="logo logo-lg"
              />
            </Link>
          </div>
          <div className="navbar-content">
            <ul className="pc-navbar">
              <li className="pc-item pc-caption">
                <label>{t('dashboard')}</label> {/* Dynamic translation for 'Dashboard' */}
                <i className="ti ti-dashboard"></i>
              </li>

              {/* Common for all roles */}

              {/* Conditional rendering based on role */}
              {role === "seller" && (
                <>
                  <li className="pc-item">
                    <Link to="/SellerDashboard" className="pc-link">
                      <span className="pc-micon">
                        <i className="ti ti-dashboard"></i>
                      </span>
                      <span className="pc-mtext">{t('dashboard')}</span> {/* Dynamic translation */}
                    </Link>
                  </li>

                  <li className="pc-item">
                    <Link to="/SellerOrder" className="pc-link">
                      <span className="pc-micon">
                        <i className="ti ti-diamond"></i>
                      </span>
                      <span className="pc-mtext">{t('auctions')}</span> {/* Dynamic translation */}
                    </Link>
                  </li>
                </>
              )}

              {role === "buyer" && (
                <>
                  <li className="pc-item">
                    <Link to="/BuyerDashboard" className="pc-link">
                      <span className="pc-micon">
                        <i className="ti ti-dashboard"></i>
                      </span>
                      <span className="pc-mtext">{t('dashboard')}</span> {/* Dynamic translation */}
                    </Link>
                  </li>

                  <li className="pc-item">
                    <Link to="/ViewAuction" className="pc-link">
                      <span className="pc-micon">
                        <i className="ti ti-diamond"></i>
                      </span>
                      <span className="pc-mtext">{t('joined_auctions')}</span> {/* Dynamic translation */}
                    </Link>
                  </li>
                </>
              )}

              <li className="pc-item">
                <Link to="/" className="pc-link" onClick={handleLogout}>
                  <span className="pc-micon">
                    <i className="ti ti-logout"></i>
                  </span>
                  <span className="pc-mtext">{t('logout')}</span> {/* Dynamic translation */}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}

export default Sidebar;
