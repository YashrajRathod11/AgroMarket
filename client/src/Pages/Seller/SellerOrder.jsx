import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../Components/Navbar";
import Sidebar from "../../Components/Sidebar";
import Footer from "../../Components/Footer";
import { toast } from "react-hot-toast";
import { API_URL } from "../../Const";
import { useTranslation } from "react-i18next";

function SellerOrder() {
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState([]);
  const [showCA, setshowCA] = useState("none");
  const id = localStorage.getItem("id");
  const { t } = useTranslation();

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "seller") {
      navigate("/NotAuthorized");
    }
  }, [navigate]);

  // Fetch auction data
  const fetchAuctions = async () => {
    try {
      const response = await fetch(`${API_URL}/auction/auctions/${id}`);
      if (!response.ok) {
        throw new Error("Not Found auctions");
      }
      const data = await response.json();
      console.log(data);

      setAuctions(data.auctions || []);
    } catch (error) {
      toast.error("Not Found Auctions");
    }
  };
  useEffect(() => {
    fetchAuctions();
  }, []);

  const token = localStorage.getItem("token");
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target); // Directly create FormData from the form

    if (!token) {
      toast.error("Token not found. Please log in.");
      return;
    }

    const formatDateTime = (value) => {
      const [date, time] = value.split("T");
      return `${date} ${time}:00`;
    };

    // Append formatted start_date and end_date to FormData
    const startDate = formData.get("start_date");
    const endDate = formData.get("end_date");

    formData.set("start_date", formatDateTime(startDate));
    formData.set("end_date", formatDateTime(endDate));

    try {
      const response = await fetch(`${API_URL}/auction/create_auction`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`, // Token for authorization
        },
        body: formData, // Send FormData
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Auction created successfully!");
        e.target.reset(); // Reset the form on success
        fetchAuctions();
      } else {
        toast.error(result.message || "Failed to create the auction.");
      }
    } catch (error) {
      console.error("Error creating auction:", error);
      toast.error("An error occurred. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this auction?")) {
      try {
        const response = await fetch(
          `${API_URL}/auction/delete_auction/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          alert("Auction deleted successfully!");
          // Refresh the auction list
          fetchAuctions();
        } else {
          const data = await response.json();
          alert(`Error: ${data.error}`);
        }
      } catch (error) {
        console.error("Error deleting auction:", error);
        alert("An error occurred while deleting the auction.");
      }
    }
  };

  const [selectedAuction, setSelectedAuction] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleEdit = (auction) => {
    setSelectedAuction(auction);

    setShowEditModal(true); // Opens a modal (implement modal component separately)
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    const formatToISO = (dateString) => {
      const date = new Date(dateString); // Parse the input date string
      return date.toISOString().slice(0, 16); // Get 'YYYY-MM-DDTHH:MM'
    };

    formData.append("item_name", selectedAuction.item_name);
    formData.append("description", selectedAuction.description);
    formData.append("starting_price", selectedAuction.starting_price);
    formData.append("start_date", formatToISO(selectedAuction.start_date));
    formData.append("end_date", formatToISO(selectedAuction.end_date));
    formData.append("status", selectedAuction.status);

    if (selectedAuction.image) {
      formData.append("img", selectedAuction.image); // Adding the uploaded image
    }

    try {
      const response = await fetch(
        `${API_URL}/auction/update_auction/${selectedAuction.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`, // Replace `token` with your token logic
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update auction item");
      }

      const data = await response.json();
      console.log(data);

      // Show success toast
      toast.success("Auction item updated successfully!");

      setShowEditModal(false); // Close the modal on success
      fetchAuctions(); // Refresh the auctions list
    } catch (error) {
      console.error("Error:", error);

      // Show error toast
      toast.error("Failed to update auction item. Please try again.");
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      setSelectedAuction({ ...selectedAuction, image: file });
    }
  };

  const handleShowCA = () => {
    if (showCA == "none") {
      setshowCA("block");
    } else {
      setshowCA("none");
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />
      <div className="pc-container">
        <div className="pc-content">
          <div className="w-100 text-end">
            <button onClick={handleShowCA} className="btn btn-primary m-2">
              {t("create_auction")}
            </button>
          </div>
          <div className="row">
            <div className={`col-sm-12 d-${showCA}`}>
              <div className="card">
                <div className="card-header">
                  <h5>{t("create_auction")}</h5>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    <input
                      type="text"
                      className="form-control"
                      id="seller_id"
                      name="seller_id"
                      placeholder={t("form.seller_id")}
                      required
                      value={id}
                      hidden
                    />
                    <div className="mb-3">
                      <label htmlFor="item_name" className="form-label">
                        {t("form.item_name")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="item_name"
                        name="item_name"
                        placeholder={t("form.item_name_placeholder")}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="img" className="form-label">
                        {t("form.image")}
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        id="img"
                        name="img"
                        accept="image/*"
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="description" className="form-label">
                        {t("form.description")}
                      </label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        rows="4"
                        placeholder={t("form.description_placeholder")}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="starting_price" className="form-label">
                        {t("form.starting_price")}
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        id="starting_price"
                        name="starting_price"
                        placeholder={t("form.starting_price_placeholder")}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="start_date" className="form-label">
                        {t("form.start_date")}
                      </label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        id="start_date"
                        name="start_date"
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="end_date" className="form-label">
                        {t("form.end_date")}
                      </label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        id="end_date"
                        name="end_date"
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary w-100">
                      {t("form.create_auction")}
                    </button>
                  </form>
                </div>
              </div>
            </div>
            <div className="col-sm-12 mt-4">
              <div className="card">
                <div className="card-header">
                <h5>{t('auction_list.title')}</h5>
                </div>
                <div className="card-body">
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>{t("auction_list.image")}</th>
                        <th>{t("auction_list.item_name")}</th>
                        <th>{t("auction_list.description")}</th>
                        <th>{t("auction_list.starting_price")}</th>
                        <th>{t("auction_list.start_date")}</th>
                        <th>{t("auction_list.end_date")}</th>
                        <th>{t("auction_list.status")}</th>
                        <th>{t("auction_list.bid_lock")}</th>
                        <th>{t("auction_list.actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auctions.length > 0 ? (
                        auctions.map((auction) => (
                          <tr key={auction.id}>
                            <td>
                              <a
                                href={`${API_URL}/${auction.image_path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <img
                                  src={`${API_URL}/${auction.image_path}`}
                                  alt={auction.item_name}
                                  style={{
                                    width: "50px",
                                    height: "50px",
                                    objectFit: "cover",
                                  }}
                                />
                              </a>
                            </td>
                            <td>{auction.item_name}</td>
                            <td>{auction.description}</td>
                            <td>{auction.starting_price}</td>
                            <td>{auction.start_date}</td>
                            <td>{auction.end_date}</td>
                            <td>{auction.status}</td>
                            <td>
                              {auction?.bid_lock_status === true ? (
                                <>
                                  <div>
                                    <h6>Bid Details</h6>
                                    <p>
                                      ₹Amount:{" "}
                                      <strong>
                                        {auction?.locked_bid?.bid_amount}
                                      </strong>
                                    </p>
                                  </div>
                                  <div>
                                    <h6 className="text-primary">--Payment Details--</h6>
                                    <p>
                                      ID:{" "}
                                      <strong>
                                        {auction?.payment_details?.payment_id ||
                                          "NA"}
                                      </strong>
                                    </p>
                                    <p>
                                      Status:{" "}
                                      <strong>
                                        {auction?.payment_details?.status ||
                                          "Pending"}
                                      </strong>
                                    </p>
                                    <p>
                                      Date:{" "}
                                      <strong>
                                        {auction?.payment_details?.created_at ||
                                          "NA"}
                                      </strong>
                                    </p>
                                    <h6 className="text-primary">--Buyer Details--</h6>
                                    <p>
                                      ID:{" "}
                                      <strong>
                                        {auction?.buyer_details?.name ||
                                          "NA"}
                                      </strong>
                                    </p>
                                    <p>
                                      Status:{" "}
                                      <strong>
                                        {auction?.buyer_details?.address ||
                                          "NA"}
                                      </strong>
                                    </p>
                                    <p>
                                      Date:{" "}
                                      <strong>
                                        {auction?.buyer_details?.mobile_number ||
                                          "NA"}
                                      </strong>
                                    </p>
                                  </div>
                                </>
                              ) : (
                                "Not Locked"
                              )}
                            </td>

                            <td>
                              <div className="d-flex gap-2">
                                {auction.status === "open" ? (
                                  <>
                                    {" "}
                                    <Link
                                      className="btn btn-success btn-sm"
                                      to={`/auction/${auction.id}/`}
                                    >
                                      View
                                    </Link>
                                    <button
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleEdit(auction)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="btn btn-danger btn-sm ml-2"
                                      onClick={() => handleDelete(auction.id)}
                                    >
                                      Delete
                                    </button>
                                  </>
                                ) : (
                                  "-"
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="text-center">
                            No auctions available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />

      {showEditModal && selectedAuction && (
        <div className="modal show" style={{ display: "block" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Auction</h5>
                <button
                  type="button"
                  className="close"
                  onClick={() => setShowEditModal(false)}
                >
                  &times;
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleEditSubmit}>
                  <div className="form-group">
                    <label>{t("form.item_name")}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={selectedAuction.item_name}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          item_name: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>{t("form.description")}</label>
                    <textarea
                      className="form-control"
                      value={selectedAuction.description}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>{t("form.starting_price")}</label>
                    <input
                      type="number"
                      className="form-control"
                      value={selectedAuction.starting_price}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          starting_price: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>{t("form.start_date")}</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={new Date(selectedAuction.start_date)
                        .toISOString()
                        .slice(0, 16)}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          start_date: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>{t("form.end_date")}</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={new Date(selectedAuction.end_date)
                        .toISOString()
                        .slice(0, 16)}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          end_date: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      className="form-control"
                      value={selectedAuction.status}
                      onChange={(e) =>
                        setSelectedAuction({
                          ...selectedAuction,
                          status: e.target.value,
                        })
                      }
                    >
                      {selectedAuction.status != "closed" ? (
                        <option value={selectedAuction.status}>
                          {selectedAuction.status}
                        </option>
                      ) : (
                        ""
                      )}

                      <option value="closed">closed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t("form.image")}</label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e)}
                    />
                  </div>
                  <div className="text-center">
                    <button type="submit" className="btn btn-success m-2">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary ml-2"
                      onClick={() => setShowEditModal(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SellerOrder;
