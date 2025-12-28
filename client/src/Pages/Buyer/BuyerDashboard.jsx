import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import Navbar from "../../Components/Navbar";
import AuctionCard from "../../Components/AuctionCard";
import Sidebar from "../../Components/Sidebar";
import Footer from "../../Components/Footer";
import { Link } from 'react-router-dom';
import { API_URL } from "../../Const";
import { useTranslation } from "react-i18next";

const BuyerDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [auctionItems, setAuctionItems] = useState([]); // State to hold auction items
  const [loading, setLoading] = useState(true); // State to handle loading state
  const [error, setError] = useState(null); // State to handle errors

  // Fetch auction data from the API
  useEffect(() => {
    const fetchAuctionData = async () => {
      try {
        const response = await fetch(`${API_URL}/auction/auctions`); // Replace with your API endpoint
        if (!response.ok) {
          throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        setAuctionItems(data.auctions); // Assuming the response has a key "auctions"
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchAuctionData();
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('role'); 
    if (role !== 'buyer') {
      navigate('/NotAuthorized'); 
    }
  }, [navigate]);
  return (
    
    <>
      <Navbar />
      <Sidebar />

      <div class="pc-container">
        <div class="pc-content">
          <div class="row">
          <div className="col-sm-12">
              <div className="card">
                <div className="card-header">
                  <h5>{t('current_open_auctions')}</h5>
                </div>
                <div className="card-body">
                  {loading ? (
                    <p>Loading auctions...</p>
                  ) : error ? (
                    <p>Error loading auctions: {error}</p>
                  ) : auctionItems.length > 0 ? (
                    <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                      {auctionItems.map((item) => (
                        <AuctionCard key={item.id} {...item} btnName={'Join Live Auction'} btnClass={'success'} cardBg={'#e3f5f7'} />
                      ))}
                    </div>
                  ) : (
                    <p>No auctions available at the moment.</p>
                  )}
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

export default BuyerDashboard;
