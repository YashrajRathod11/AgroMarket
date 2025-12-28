import React, { useEffect, useState } from "react";
import { socket } from "./socketService";
import { useParams } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import toast from "react-hot-toast";

const AuctionChat = () => {
  const { auctionId, name } = useParams();
  const [auction, setAuction] = useState({});
  const [bids, setBids] = useState([]);
  const [newBid, setNewBid] = useState("");
  const currentUser = localStorage.getItem("id");
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  useEffect(() => {
    fetchAuctionDetails();

    socket.emit("join_auction", { auction_id: auctionId });

    socket.on("new_bid", (data) => {
      highlightNewBid(data);
    });

    return () => {
      socket.emit("leave_auction", { auction_id: auctionId });
      socket.off("new_bid");
    };
  }, [auctionId]);

  const fetchAuctionDetails = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/bid/${auctionId}/bids`
      );
      const data = await response.json();
      if (response.ok) {
        setAuction(data.auction);
        setBids(data.bids);
      } else {
        console.error("Error fetching auction details:", data.error);
      }
    } catch (error) {
      console.error("Error fetching auction details:", error);
    }
  };

  const highlightNewBid = (data) => {
    setBids((prevBids) => {
      // Check if bid already exists
      const exists = prevBids.some(
        (bid) =>
          bid.bidder_id === data.bidder_id &&
          bid.bid_amount === data.bid_amount &&
          new Date(bid.bid_time).getTime() === new Date(data.bid_time).getTime()
      );

      if (!exists) {
        const newBids = [...prevBids, { ...data, isNew: true }];

        // Remove highlight after 10 seconds
        setTimeout(() => {
          setBids((currentBids) =>
            currentBids.map((bid) =>
              bid.bid_amount === data.bid_amount &&
              bid.bidder_id === data.bidder_id
                ? { ...bid, isNew: false }
                : bid
            )
          );
        }, 10000);

        return newBids;
      }

      return prevBids;
    });
  };

  const handlePlaceBid = async () => {
    if (!newBid || isNaN(newBid)) return;

    const bidTime = new Date();
    const bidData = {
      bidder_id: currentUser,
      bid_amount: parseFloat(newBid),
      bid_time: bidTime.toISOString(),
    };

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/auctions/${auctionId}/bids`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bidData),
        }
      );
      if (response.ok) {
        socket.emit("new_bid", {
          auction_id: auctionId,
          ...bidData,
        });

        setNewBid("");
      } else {
        const errorData = await response.json();
        console.error("Error placing bid:", errorData.message);
        toast.error(errorData.error);
      }
    } catch (error) {
      console.error("Error placing bid:", error);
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
                <div className="card-header bg-primary text-white">
                  <h5 className="mb-0">Live Auction</h5>
                </div>
                <div className="card-body">
                  <div className="auction-chat">
                    <h4 className="text-center mb-4">
                      Auction Name: {auction.item_name || "Loading..."}
                    </h4>
                    <p className="text-center text-muted">
                      {auction.description || ""}
                    </p>
                    <p className="text-center text-success fw-bold">
                      Starting Price: ₹{auction.starting_price || ""}
                    </p>

                    <div className="bids-section mb-4">
                      <h5 className="mb-3 text-center">Live Bids</h5>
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
                                    className={bid.isNew ? "table-warning" : ""} // Highlight new bids
                                  >
                                    <td>
                                      {bid.bidder_id == currentUser ? (
                                        <strong>You</strong>
                                      ) : (
                                        bid.bidder_name ||
                                        `User ${bid.bidder_id}`
                                      )}
                                    </td>
                                    <td>₹{bid.bid_amount.toFixed(2)}</td>
                                    <td>
                                      {new Date(bid.bid_time).toLocaleString()}
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="text-center text-muted">
                            No bids yet. Be the first to bid!
                          </div>
                        )}
                      </div>
                    </div>

                    {auction.status === "open" ? (
                      <div className="bid-section">
                        <h5 className="mb-3">Place Your Bid</h5>
                        <div className="input-group">
                          <input
                            type="number"
                            value={newBid}
                            onChange={(e) => setNewBid(e.target.value)}
                            className="form-control"
                            placeholder="Enter your bid amount"
                          />
                          <button
                            onClick={handlePlaceBid}
                            className="btn btn-success"
                            disabled={!newBid || isNaN(newBid)}
                          >
                            Place Bid
                          </button>
                        </div>
                      </div>
                    ) : (
                      <h2 className="text-danger">Auction Closed</h2>
                    )}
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

export default AuctionChat;
