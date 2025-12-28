import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../Const.js";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";

function Register() {
  const { t, i18n } = useTranslation();
  const [showPassword, setShowPassword] = useState(false); // Toggle password visibility
  const [showOTPModal, setShowOTPModal] = useState(false); // Toggle OTP modal
  const [otp_code, setOtp] = useState(""); // Store entered OTP
  const [username, setusername] = useState(""); // Store the email for OTP verification
  const [loading, setLoading] = useState(false); // Loader for OTP verification
  const [timer, setTimer] = useState(600); // 10 minute timer (in seconds)
  const navigate = useNavigate();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  // Start the timer countdown
  useEffect(() => {
    let interval;
    if (showOTPModal && timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else if (timer === 0) {
      toast.error(t('otp_expired'));
      setShowOTPModal(false);
    }

    return () => clearInterval(interval);
  }, [showOTPModal, timer]);

  // Handle form submission
  const handleSubmit = async (e) => {
    setLoading(true);

    e.preventDefault();

    const form = new FormData(e.target);
    const formDataObject = {};

    form.forEach((value, key) => {
      formDataObject[key] = value;
    });

    // Save the email to resend OTP later if needed
    setusername(formDataObject.username);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formDataObject),
      });
      const data = await response.json();
      console.log(data);

      if (response.ok) {
        toast.success(t('registration_success'));
        setShowOTPModal(true);
      } else {
        toast.error(t('registration_failed'));
      }
    } catch (error) {
      console.error("Error submitting the form", error);
      toast.error(t('error'));
    } finally {
      setLoading(false); // Stop loader
    }
  };

  // Handle OTP verification
  const handleOTPVerification = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/verify_otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, otp_code }),
      });

      const data = await response.json();
      console.log(data);

      if (response.ok) {
        toast.success(t('otp_verified'));
        setShowOTPModal(false);
        setTimeout(() => {
          navigate("/Login");
        }, 2000);
      } else {
        toast.error(t('invalid_otp'));
      }
    } catch (error) {
      console.error("Error verifying OTP", error);
      toast.error(t('error'));
    } finally {
      setLoading(false); // Stop loader
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Format the timer countdown to MM:SS
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  return (
    <div className="auth-main" style={{ background: "#d4e7f9" }}>
      <div className="p-1">
        <select
          className="form-select"
          style={{ width: "200px" }}
          onChange={(e) => changeLanguage(e.target.value)}
          value={i18n.language}
        >
          <option value="en">{t("English")}</option>
          <option value="hi">{t("हिंदी")}</option>
          <option value="mr">{t("मराठी")}</option>
        </select>
        </div>
      <div className="auth-wrapper v3">
        <div className="auth-form">
          <div className="card mt-5">
            <div className="card-body">
              <a href="#" className="d-flex justify-content-center mt-3">
                <img
                  src="./assets/images/logo.png"
                  width={"120px"}
                  alt="image"
                  className="img-fluid brand-logo"
                />
              </a>

              <h5 className="mb-4 d-flex justify-content-center">
                {t("sign_up")}
              </h5>

              <form onSubmit={handleSubmit}>
                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="floatingInput2"
                    placeholder="Full Name"
                    name="name"
                    required
                  />
                  <label htmlFor="floatingInput2">{t('full_name')}</label>
                </div>
                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="floatingInput2"
                    placeholder="Username"
                    name="username"
                    required
                  />
                  <label htmlFor="floatingInput2">{t('username')}</label>
                </div>

                <div className="form-floating mb-3">
                  <input
                    type="email"
                    className="form-control"
                    id="floatingInput3"
                    placeholder="Email Address"
                    name="email"
                    required
                  />
                  <label htmlFor="floatingInput3">{t('email')}</label>
                </div>

                <div className="form-floating mb-3 position-relative">
                  <input
                    type={showPassword ? "text" : "password"} // Toggle between text and password input type
                    className="form-control"
                    id="floatingInput4"
                    placeholder="Password"
                    name="password"
                    required
                  />
                  <label htmlFor="floatingInput4">{t('password')}</label>
                  <span
                    onClick={togglePasswordVisibility}
                    style={{
                      cursor: "pointer",
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}{" "}
                    {/* Display 'Show' or 'Hide' based on visibility */}
                  </span>
                </div>

                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="floatingInput5"
                    placeholder="Address"
                    name="address"
                    required
                  />
                  <label htmlFor="floatingInput5">{t('address')}</label>
                </div>

                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="floatingInput6"
                    placeholder="Mobile Number"
                    name="mobile_number"
                    required
                  />
                  <label htmlFor="floatingInput6">{t('mobile_number')}</label>
                </div>

                <div className="mb-3">
                  <label htmlFor="role" className="form-label">
                    I am*
                  </label>
                  <div className="d-flex">
                    <div className="form-check me-4">
                      <input
                        type="radio"
                        id="buyer"
                        name="role"
                        value="buyer"
                        className="form-check-input"
                        required
                      />
                      <label htmlFor="buyer" className="form-check-label">
                      {t('buyer')}
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="seller"
                        name="role"
                        value="seller"
                        className="form-check-input"
                        required
                      />
                      <label htmlFor="seller" className="form-check-label">
                      {t('seller')}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="d-grid mt-4">
                  {loading ? (
                    <button className="btn btn-primary" disabled>
                      {t('loading')}
                    </button>
                  ) : (
                    <button type="submit" className="btn btn-secondary p-2">
                      {t('sign_up')}
                    </button>
                  )}
                </div>
              </form>

              <hr />
              <h5 className="d-flex justify-content-center">
              {t('already_have_account')}{' '}
                <Link to="/Login" className="ms-2 text-primary">
                {t('login_here')}
                </Link>
              </h5>
            </div>
          </div>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOTPModal && (
        <div
          className="modal"
          style={{ display: "block", backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{t('verify_otp')}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowOTPModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>{t('enter_otp')}</p>
                <input
                  type="text"
                  className="form-control"
                  placeholder={t('enter_otp')}
                  value={otp_code}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <p className="mt-2 text-danger">
                {t('time_remaining')}: {formatTime(timer)}
                </p>
              </div>
              <div className="modal-footer">
                {loading ? (
                  <button className="btn btn-primary" disabled>
                    {t('loading')}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOTPVerification}
                  >
                    {t('verify_otp')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;
