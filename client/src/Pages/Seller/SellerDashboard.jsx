import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import Navbar from "../../Components/Navbar";
import Sidebar from "../../Components/Sidebar";
import Footer from "../../Components/Footer";
import { API_URL } from "../../Const";
import { useTranslation } from "react-i18next";  // Import the useTranslation hook

function SellerDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();  // Initialize translation
  const [totalAuction, setTotalAuction] = useState(0);
  const id = localStorage.getItem("id");

  const fetchAuctions = async () => {
    try {
      const response = await fetch(`${API_URL}/auction/auctions/${id}`);
      if (!response.ok) {
        throw new Error("Not Found auctions");
      }
      const data = await response.json();
      setTotalAuction(data.total_auctions || 0);
    } catch (error) {
      toast.error(t('not_found_auctions'));  // Use translated error message
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'seller') {
      navigate('/NotAuthorized');
    }
  }, [navigate]);

  return (
    <>
      <Navbar />
      <Sidebar />

      <div className="pc-container">
        <div className="pc-content">
          <div className="row">
            <div className="col-xl-12 col-md-6">
              <div className="card bg-secondary-dark dashnum-card text-white overflow-hidden">
                <span className="round small"></span>
                <span className="round big"></span>
                <div className="card-body">
                  <div className="row">
                    <div className="col">
                      <div className="avtar avtar-lg">
                        <i className="text-white ti ti-credit-card"></i>
                      </div>
                    </div>
                  </div>
                  <span className="text-white d-block f-34 f-w-500 my-2">
                    {totalAuction} <i className="ti ti-arrow-up-right-circle opacity-50"></i>
                  </span>
                  <p className="mb-0 opacity-50">{t('total_auctions')}</p>  {/* Dynamic text */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default SellerDashboard;
