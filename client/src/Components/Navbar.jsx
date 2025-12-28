import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function Navbar() {
  const { t, i18n } = useTranslation();
  const userId = localStorage.getItem("id");
  const [userName, setUserName] = useState("");

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  const fetchUserName = async (userId) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/auth/users/${userId}`
      );
      const data = await response.json();
      if (response.ok) {
        setUserName(data.name);
      }
    } catch (error) {
      console.error(`Error fetching name for bidder ${bidderId}:`, error);
    }
    return null;
  };

  useEffect(() => {
    fetchUserName(userId);
  }, []);

  return (
    <>
      <header class="pc-header" style={{ padding: "0px" }}>
        <div class="header-wrapper">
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
          <div class="ms-auto">
            <h4>
              {t('welcome_back')}, <span class="small text-muted"> {userName}</span>
            </h4>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
