import React from "react";
import { useNavigate } from "react-router-dom";

const AuctionCard = ({
  id,
  item_name,
  description,
  starting_price,
  start_date,
  end_date,
  status,
  image,
  btnName,
  btnClass,
  cardBg
}) => {
  const navigate = useNavigate();
  const uder_ID = localStorage.getItem("id");

  const handleJoinAuction = () => {
    navigate(`/auction/chat/${id}/${item_name}/${uder_ID}`); // Navigate to the chat page with the auction ID
  };

  return (
    <div className="auction-card bg-cyan-100" style={{background: cardBg}}>
      <img
        src={`http://127.0.0.1:5000/${image}`}
        alt={item_name}
        className="auction-card-img"
      />
      <div className="auction-card-content">
        <h2 className="auction-card-title">{item_name}</h2>
        <p className="auction-card-description">{description}</p>
        <p className="auction-card-price">
          <strong>Starting Price:</strong>₹{starting_price}
        </p>
        <p className="auction-card-dates">
          <strong>Start Date:</strong> {new Date(start_date).toLocaleDateString()} <br />
          <strong>End Date:</strong> {new Date(end_date).toLocaleDateString()}
        </p>
        {status === "open"? (<button onClick={handleJoinAuction} className={`btn btn-${btnClass} w-100`}>
          {btnName}
        </button>) : <span className="text-danger">Auction Closed</span>}
      </div>
    </div>
  );
};

export default AuctionCard;
