// File: src/AboutUs.js
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const About = () => {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      {/* Preloader Section */}
      <div className="loader-bg">
        <div className="loader-track">
          <div className="loader-fill"></div>
        </div>
      </div>

      {/* Navbar Section */}
      <nav className="navbar navbar-expand-md navbar-light default py-1">
        <div className="container">
          <Link className="navbar-brand py-0 my-0" to="/">
            <img
              src="/assets/images/logo.png"
              width="175px"
              alt="logo"
              className="img-fluid"
            />
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarTogglerDemo01"
            aria-controls="navbarTogglerDemo01"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarTogglerDemo01">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item mx-3">
                <Link className="nav-link text-dark active" to="/">
                  {t("home")}
                </Link>
              </li>
              <li className="nav-item mx-3">
                <Link className="nav-link text-dark" to="/about">
                  {t("about")}
                </Link>
              </li>
              <li className="nav-item mx-3">
                <Link className="btn btn-success" to="/login">
                  {t("logintop")}
                </Link>
              </li>
              <li className="nav-item">
                <select
                  className="form-select"
                  onChange={(e) => changeLanguage(e.target.value)}
                  value={i18n.language}
                >
                  <option value="en">{t("English")}</option>
                  <option value="hi">{t("हिंदी")}</option>
                  <option value="mr">{t("मराठी")}</option>
                </select>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* About Us Section */}
      <div className="about-us">
        {/* Hero Section */}
        <section className="hero-section text-white text-center d-flex align-items-center justify-content-center">
          <div className="container">
            <h1 className="display-4 fw-bold" style={{ color: "greenyellow" }}>
              {t("about_us.title")}
            </h1>
            <p className="lead mt-3">{t("about_us.description")}</p>
          </div>
        </section>

        {/* Mission and Vision Section */}
        <section className="container my-5">
          <div className="row align-items-center">
            <div className="col-md-6">
              <img
                src="https://images.unsplash.com/photo-1523349122880-44486ffa7b14?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt={t("about_us.mission_image_alt")}
                className="img-fluid rounded shadow-sm"
              />
            </div>
            <div className="col-md-6 text-center text-md-start">
              <h2 className="fw-bold">{t("about_us.mission_title")}</h2>
              <p className="mt-3">{t("about_us.mission_text")}</p>
              <h2 className="fw-bold mt-4">{t("about_us.vision_title")}</h2>
              <p className="mt-3">{t("about_us.vision_text")}</p>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="container text-center my-5">
          <h2 className="fw-bold mb-4">{t("about_us.team_title")}</h2>
          <div className="row">
            <div className="col-md-4">
              <img
                src="https://images.unsplash.com/photo-1557862921-37829c790f19?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                width="250px"
                height="250px"
                alt={t("about_us.team_member_1_alt")}
                className="rounded-circle mb-3 shadow-sm"
              />
              <h5 className="fw-bold">{t("about_us.team_member_1_name")}</h5>
              <p>{t("about_us.team_member_1_role")}</p>
            </div>
            <div className="col-md-4">
              <img
                src="https://images.unsplash.com/photo-1615109398623-88346a601842?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                width="250px"
                height="250px"
                alt={t("about_us.team_member_2_alt")}
                className="rounded-circle mb-3 shadow-sm"
              />
              <h5 className="fw-bold">{t("about_us.team_member_2_name")}</h5>
              <p>{t("about_us.team_member_2_role")}</p>
            </div>
            <div className="col-md-4">
              <img
                src="https://images.unsplash.com/photo-1642978277577-83c6ceac4820?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDV8fHxlbnwwfHx8fHw%3D"
                width="250px"
                height="250px"
                alt={t("about_us.team_member_3_alt")}
                className="rounded-circle mb-3 shadow-sm"
              />
              <h5 className="fw-bold">{t("about_us.team_member_3_name")}</h5>
              <p>{t("about_us.team_member_3_role")}</p>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="bg-light py-5">
          <div className="container text-center">
            <h2 className="fw-bold mb-4">{t("about_us.values_title")}</h2>
            <div className="row">
              <div className="col-md-4">
                <i className="fas fa-handshake fa-3x text-primary mb-3"></i>
                <h5 className="fw-bold">{t("about_us.value_1_title")}</h5>
                <p>{t("about_us.value_1_text")}</p>
              </div>
              <div className="col-md-4">
                <i className="fas fa-seedling fa-3x text-success mb-3"></i>
                <h5 className="fw-bold">{t("about_us.value_2_title")}</h5>
                <p>{t("about_us.value_2_text")}</p>
              </div>
              <div className="col-md-4">
                <i className="fas fa-chart-line fa-3x text-warning mb-3"></i>
                <h5 className="fw-bold">{t("about_us.value_3_title")}</h5>
                <p>{t("about_us.value_3_text")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="container text-center my-5">
          <h2 className="fw-bold mb-4">{t("about_us.contact_title")}</h2>
          <p>
            {t("about_us.contact_text")}{" "}
            <a
              href="mailto:contact@agrimarketplace.com"
              className="text-primary"
            >
              contact@agromarket.com
            </a>
          </p>
          <p>{t("about_us.contact_phone")}</p>
        </section>

        {/* Footer */}
        <footer className="bg-dark text-white text-center py-3">
          <p>{t("footer_message")}</p>
        </footer>
      </div>
    </>
  );
};

export default About;
