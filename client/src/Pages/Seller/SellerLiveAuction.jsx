import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import { socket } from "../../Components/socketService";
import Navbar from "../../Components/Navbar";
import Sidebar from "../../Components/Sidebar";
import { toast } from "react-hot-toast";
import axios from "axios"; 
import { API_URL } from "../../Const";

const SellerLiveAuction = () => {
  const { auctionId } = useParams();
  const [auction, setAuction] = useState({});
  const [bids, setBids] = useState([]);
  const [bidderNames, setBidderNames] = useState({});
  const navigate = useNavigate();
  const currentUser = localStorage.getItem("id");
  const sellerId = localStorage.getItem("id");
  const role = localStorage.getItem("role");

  // Logout Handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  useEffect(() => {
    fetchAuctionDetails();

    // Join auction room via socket
    socket.emit("join_auction", { auction_id: auctionId });

    socket.on("new_bid", (data) => {
      console.log("New bid received:", data);
      highlightNewBid(data);
    });

    return () => {
      socket.emit("leave_auction", { auction_id: auctionId });
      socket.off("new_bid");
    };
  }, [auctionId]);

  // Fetch Auction Details
  const fetchAuctionDetails = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/bid/${auctionId}/bids`
      );
      const data = await response.json();
      if (response.ok) {
        console.log("Auction Details:", data);
        setAuction(data.auction);

        // Populate bidder names
        const namesMap = {};
        data.bids.forEach((bid) => {
          namesMap[bid.bidder_id] = bid.bidder_name;
        });
        setBidderNames(namesMap);
        setBids(data.bids);
      } else {
        console.error("Error fetching auction details:", data.error);
        toast.error(data.error || "Failed to load auction details");
      }
    } catch (error) {
      console.error("Error fetching auction details:", error);
      toast.error("Failed to load auction details");
    }
  };

  // Handle new bids and highlight them
  const highlightNewBid = async (data) => {
    setBids((prevBids) => {
      const exists = prevBids.some(
        (bid) =>
          bid.bidder_id === data.bidder_id &&
          bid.bid_amount === data.bid_amount &&
          new Date(bid.bid_time).getTime() === new Date(data.bid_time).getTime()
      );

      if (!exists) {
        const bidderName =
          bidderNames[data.bidder_id] || `User ${data.bidder_id}`;

        const newBid = {
          ...data,
          bidder_name: bidderName,
          isNew: true,
        };

        // Fetch bidder name dynamically if not already available
        if (!bidderNames[data.bidder_id]) {
          fetchBidderName(data.bidder_id).then((name) => {
            setBidderNames((prev) => ({
              ...prev,
              [data.bidder_id]: name || `User ${data.bidder_id}`,
            }));
            setBids((currentBids) =>
              currentBids.map((bid) =>
                bid.bidder_id === data.bidder_id
                  ? { ...bid, bidder_name: name || `User ${data.bidder_id}` }
                  : bid
              )
            );
          });
        }

        return [...prevBids, newBid];
      }

      return prevBids;
    });
  };

  // Fetch Bidder Name
  const fetchBidderName = async (bidderId) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/auth/users/${bidderId}`
      );
      const data = await response.json();
      if (response.ok) {
        console.log(`Fetched name for bidder ${bidderId}:`, data.name);
        return data.name;
      }
    } catch (error) {
      console.error(`Error fetching name for bidder ${bidderId}:`, error);
    }
    return null;
  };

  // Lock a Bid
  const handleLockBid = async (bidId) => {
    try {
      const response = await axios.post(`http://127.0.0.1:5000/bid/lock_bid`, {
        auction_id: auctionId,
        bid_id: bidId,
        seller_id: sellerId,
      });

      const formData = new FormData();
      formData.append("status", "closed");
      const token = localStorage.getItem("token");
      const response2 = await fetch(
        `${API_URL}/auction/update_auction_status/${auctionId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`, // Replace `token` with your token logic
          },
          body: formData,
        }
      );


      const data = await response2.json();
      setAuction((prevAuction) => ({
        ...prevAuction, // Spread the previous auction state
        status: "closed", // Update the status field
      }));
      
      toast.success("Bid locked successfully");
    } catch (error) {
      console.error("Error locking bid:", error.response || error.message);
      toast.error(
        error.response?.data?.error || "An error occurred while locking bid"
      );
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />
      <div className="pc-container">
        <div className="pc-content">
          <div className="row justify-content-center">
            <div className="col-lg-12 col-md-10 col-sm-12">
              <div className="card shadow-sm">
                <div
                  className="card-header text-white d-flex justify-content-between"
                  style={{ background: "#17476e" }}
                >
                  <h5 className="mb-0 text-white d-inline ">Auction </h5>
                  {auction.status === "closed" ? (
                    ""
                  ) : (
                    <h5 className="text-red blink-soft">Live</h5>
                  )}
                  <h5 className={`d-inline text-white`}>
                    Status:{" "}
                    <span
                      className={`d-inline text-${
                        auction.status === "closed" ? "warning" : "success"
                      }`}
                    >
                      {auction.status}
                    </span>
                  </h5>
                </div>
                <div className="card-body">
                  <h4 className="text-center mb-4">
                    Auction Name: {auction.item_name || "Loading..."}
                  </h4>
                  <p className="text-center text-muted">
                    {auction.description || ""}
                  </p>
                  <p className="text-center text-muted">
                    Starting Price: ₹{auction.starting_price?.toFixed(2)}
                  </p>

                  <div className="bids-section mb-4">
                    {auction.status === "open" && (
                      <h5 className="mb-3 text-center">Live Bids</h5>
                    )}
                    <div
                      className="bids-list border rounded p-3"
                      style={{
                        height: "300px",
                        overflowY: "auto",
                        backgroundColor: "#f8f9fa",
                      }}
                    >
                      {bids.length > 0 ? (
                        <table className="table table-striped table-bordered">
                          <thead className="table-dark">
                            <tr>
                              <th scope="col">Bidder</th>
                              <th scope="col">Bid Amount</th>
                              <th scope="col">Time</th>
                              <th scope="col">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {bids
                              .slice()
                              .sort(
                                (a, b) =>
                                  new Date(b.bid_time) - new Date(a.bid_time)
                              )
                              .map((bid, index) => (
                                <tr
                                  key={index}
                                  className={bid.isNew ? "table-warning" : ""}
                                >
                                  <td>
                                    {bid.bidder_id === currentUser ? (
                                      <strong>You</strong>
                                    ) : (
                                      bid.bidder_name || `User ${bid.bidder_id}`
                                    )}
                                  </td>
                                  <td>₹{bid.bid_amount.toFixed(2)}</td>
                                  <td>
                                    {new Date(bid.bid_time).toLocaleString()}
                                  </td>
                                  <td>
                                    {auction.status==="open"? <button
                                      className="btn btn-primary btn-sm"
                                      type="button"
                                      onClick={() => handleLockBid(bid.id)}
                                    >
                                      Lock Bid & Closed Auction
                                    </button> : ""}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-muted">
                          No bids yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SellerLiveAuction;
