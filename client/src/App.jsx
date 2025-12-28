import React from "react";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import './i18n';
import "./App.css";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import SellerDashboard from "./Pages/Seller/SellerDashboard";
import SellerOrder from "./Pages/Seller/SellerOrder";
import BuyerDashboard from "./Pages/Buyer/BuyerDashboard";
import ViewAuction from "./Pages/Buyer/ViewAuction";
import NotAuthorized from "./Pages/NotAuthorized";
import About from "./Pages/About";
import AuctionChat from "./Components/AuctionChat";
import SellerLiveAuction from "./Pages/Seller/SellerLiveAuction";
import "react-toastify/dist/ReactToastify.css";
import { Toaster } from "react-hot-toast";
import { ToastContainer } from "react-toastify";

function App() {
  return (
    <>
      <ToastContainer />
      <Toaster position="top-center" reverseOrder={false} />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/SellerDashboard" element={<SellerDashboard />} />
          <Route path="/SellerOrder" element={<SellerOrder />} />
          <Route path="/BuyerDashboard" element={<BuyerDashboard />} />
          <Route path="/ViewAuction" element={<ViewAuction />} />
          <Route
            path="/auction/chat/:auctionId/:name/:user_ID"
            element={<AuctionChat />}
          />
          <Route path="/auction/:auctionId" element={<SellerLiveAuction />} />
          <Route path="/Not-Authorized" element={<NotAuthorized />} />
        </Routes>
      </BrowserRouter>
    
    </>
  );
}

export default App;
