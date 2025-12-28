import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { API_URL } from "../Const.js";
import { useTranslation } from "react-i18next"; // Importing useTranslation for i18n

function Login() {
  const { t, i18n } = useTranslation(); // Access translation function
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log("Login response:", data);

      if (response.ok && data.token && data.role && data.id) {
        toast.success(t("login.success_message"));
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("id", data.id);

        if (data.role === "buyer") {
          navigate("/BuyerDashboard");
        } else {
          navigate("/SellerDashboard");
        }
      } else {
        toast.error(data?.message || t("login.error"));
      }
    } catch (error) {
      console.error("Error during login:", error);
      setErrorMessage(t("login.general_error"));
      toast.error(t("login.general_error"));
    } finally {
      setIsLoading(false);
    }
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
          <div className="card my-5">
            <div className="card-body">
              <a href="#" className="d-flex justify-content-center">
                <img
                  width={"120px"}
                  src={`${import.meta.env.BASE_URL}assets/images/logo.png`}
                  className="img-fluid brand-logo"
                  alt="Logo"
                />
              </a>
              <h5 className="mb-4 d-flex justify-content-center">
                {t("login.signin_with_username")}
              </h5>
              <form onSubmit={handleLogin}>
                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="floatingInput"
                    placeholder={t("login.username")}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                  <label htmlFor="floatingInput">{t("login.username")}</label>
                </div>
                <div className="form-floating mb-3">
                  <input
                    type="password"
                    className="form-control"
                    id="floatingInput1"
                    placeholder={t("login.password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <label htmlFor="floatingInput1">{t("login.password")}</label>
                </div>
                {errorMessage && (
                  <div className="text-danger mt-3">{errorMessage}</div>
                )}
                <div className="d-grid mt-4">
                  <button
                    type="submit"
                    className="btn btn-secondary"
                    disabled={isLoading}
                  >
                    {isLoading ? t("login.signing_in") : t("login.signin")}
                  </button>
                </div>
              </form>
              <hr />
              <h5 className="d-flex justify-content-center">
                {t("login.register_prompt")}{" "}
                <Link to="/Register" className="ms-2 text-primary">
                  {t("login.register_link")}
                </Link>
              </h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
