import React, { useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import Footer from "../../Components/Footer";
import Navbar from "../../Components/Navbar";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../Const";
import toast from "react-hot-toast";
import axios from "axios";
import { useTranslation } from "react-i18next";

const ViewAuction = () => {
  const { t } = useTranslation();
  const [auctionItems, setAuctionItems] = useState([]); // State to hold auction items
  const [loading, setLoading] = useState(true); // State to handle loading state
  const [error, setError] = useState(null); // State to handle errors
  const navigate = useNavigate(); // Navigation hook
  const uid = localStorage.getItem("id");

  const fetchAuctionData = async () => {
    try {
      const response = await fetch(
        `${API_URL}/auction/auctions/by-buyer/${uid}`
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      console.log(data);

      setAuctionItems(data.auctions || []); // Assuming the response has a key "auctions"
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctionData();
  }, [uid]);

  const handleViewAuction = (id, itemName) => {
    navigate(`/auction/chat/${id}/${itemName}/${uid}`);
  };

  const handlePay = async (auctionId, amount, auctionName) => {
    try {
      const data = {
        auction_id: auctionId,
        bidder_id: uid,
        amount: parseFloat(amount), // Ensure amount is converted to float
      };

      const result = await axios.post(`${API_URL}/payment/create_order`, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      toast.success(result.data.message);

      // Initialize Razorpay options
      const options = {
        key: "rzp_test_5S90gWDttT4tIX", // Replace with your Razorpay key ID
        amount: amount, // Amount in smallest currency unit (e.g., paise)
        currency: "INR",
        name: "AgroMarket",
        description: auctionName,
        order_id: result.data.order_id,
        handler: async (response) => {
          // Handle payment success
          console.log("Payment successful:", response);

          // Send payment details to the backend for verification and saving
          await axios.post(`${API_URL}/payment/verify_payment`, {
            payment_id: response.razorpay_payment_id,
            order_id: response.razorpay_order_id,
            signature: response.razorpay_signature,
          });

          toast.success("Payment Successful!");
          fetchAuctionData();
        },
        notes: {
          address: "Razorpay Corporate Office",
        },
        theme: {
          color: "#F37254", // Customize the theme color
        },
      };

      // Open Razorpay payment form
      const razorpay = new window.Razorpay(options);
      razorpay.open();

      razorpay.on("payment.failed", (response) => {
        console.log("Payment failed:", response);
        toast.error("Payment Failed. Please try again.");
      });
    } catch (err) {
      toast.error(
        err.response?.data || "An error occurred OR Error initiating payment:"
      );
      console.log(err);
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />
      <div className="pc-container">
        <div className="pc-content">
          <div className="row">
            <div className="col-sm-12">
              <div className="card">
                <div className="card-header">
                  <h5>{t("joined_auction.title")}</h5>
                </div>
                <div className="card-body">
                  {loading ? (
                    <p>{t("joined_auction.loading")}</p>
                  ) : error ? (
                    <p>
                      {t("joined_auction.error")}: {error}
                    </p>
                  ) : auctionItems.length > 0 ? (
                    <table className="table table-bordered">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>{t("joined_auction.image")}</th>
                          <th>{t("joined_auction.auction_name")}</th>
                          <th>{t("joined_auction.description")}</th>
                          <th>{t("joined_auction.starting_price")}</th>
                          <th>{t("joined_auction.start_date")}</th>
                          <th>{t("joined_auction.end_date")}</th>
                          <th>{t("joined_auction.auction_status")}</th>
                          <th>{t("joined_auction.bids_status")}</th>
                          <th>{t("joined_auction.actions")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auctionItems.map((item, index) => (
                          <tr key={item.id}>
                            <td>{index + 1}</td>
                            <td>
                              <img
                                src={`http://127.0.0.1:5000/${item.image}`}
                                alt={item.item_name}
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                }}
                              />
                            </td>
                            <td>{item.item_name}</td>
                            <td>
                              {item.description || "No description available."}
                            </td>
                            <td>₹{item.starting_price}</td>
                            <td>
                              {new Date(item.start_date).toLocaleDateString()}
                            </td>
                            <td>
                              {new Date(item.end_date).toLocaleDateString()}
                            </td>
                            <td>
                              {item.status === "open" ? "Open" : "Closed"}
                            </td>
                            <td>
                              {item.status === "open" ? (
                                "Running"
                              ) : item.bid_lock_status == true ? (
                                <>
                                  <span className="text-success fw-bold">
                                    YOU WIN
                                  </span>
                                  <div className="mt-2">
                                    <p>
                                      Bid Amount:{" "}
                                      <strong>
                                        ₹{item.locked_bid?.bid_amount}
                                      </strong>
                                    </p>

                                    {item.payment_details?.status === "paid" ? (
                                      <>
                                        <p className="fw-bold text-secondary">-- Payment --</p>
                                        <p>
                                          ID:{" "}
                                          <strong>
                                            {item.payment_details?.payment_id}
                                          </strong>
                                        </p>
                                        <p>
                                          Status:{" "}
                                          <strong>
                                            {item.payment_details?.status}
                                          </strong>
                                        </p>
                                        <p>
                                          Date:{" "}
                                          <strong>
                                            {item.payment_details?.created_at}
                                          </strong>
                                        </p>
                                        <p className="fw-bold text-secondary">-- Seller --</p>
                                        <p>
                                        Name:{" "}
                                          <strong>
                                            {item.seller?.name}
                                          </strong>
                                        </p>
                                        <p>
                                        Address:{" "}
                                          <strong>
                                            {item.seller?.address}
                                          </strong>
                                        </p>
                                        <p>
                                        Mobile Number:{" "}
                                          <strong>
                                            {item.seller?.mobile_number}
                                          </strong>
                                        </p>
                                      </>
                                    ) : (
                                      <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() =>
                                          handlePay(
                                            item.id,
                                            item.locked_bid?.bid_amount
                                          )
                                        }
                                      >
                                        Pay
                                      </button>
                                    )}
                                  </div>
                                </>
                              ) : (
                                <span className="text-danger fw-bold">
                                  YOU LOSS
                                </span>
                              )}
                            </td>
                            <td>
                              {item.status === "open" ? (
                                <button
                                  className="btn btn-secondary"
                                  onClick={() =>
                                    handleViewAuction(item.id, item.item_name)
                                  }
                                >
                                  View Auction
                                </button>
                              ) : (
                                <span className="text-danger">
                                  Auction Closed
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p>{t('not_found_auctions')}</p>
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
};

export default ViewAuction;
