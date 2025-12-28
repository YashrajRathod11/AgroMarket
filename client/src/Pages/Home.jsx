import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Home() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      <div className="loader-bg">
        <div className="loader-track">
          <div className="loader-fill"></div>
        </div>
      </div>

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

      <div>
        <header className="hero-section text-white text-center d-flex align-items-center justify-content-center">
          <div className="container">
            <h1
              className="display-3 fw-bold text-uppercase"
              style={{ color: "greenyellow" }}
            >
              {t("agro_market")}
            </h1>

            <p className="lead mt-3 fs-4">{t("connecting_farmers")}</p>
            <div className="mt-4">
              <a href="#features" className="btn btn-outline-light btn-lg mx-2">
                {t("learn_more")}
              </a>
              <a href="#signup" className="btn btn-primary btn-lg mx-2">
                {t("get_started")}
              </a>
            </div>
          </div>
        </header>

        <div className="container my-5">
          <section className="row text-center mb-5">
            <h2 className="col-12 mb-4">{t("our_services")}</h2>
            <div className="col-md-4">
              <i className="fas fa-credit-card fa-3x text-primary mb-3"></i>
              <h5 className="mt-3">{t("online_payments")}</h5>
              <p>{t("secure_transactions")}</p>
            </div>
            <div className="col-md-4">
              <i className="fas fa-clipboard-check fa-3x text-success mb-3"></i>
              <h5 className="mt-3">{t("quality_checks")}</h5>
              <p>{t("best_quality_crops")}</p>
            </div>
            <div className="col-md-4">
              <i className="fas fa-truck fa-3x text-warning mb-3"></i>
              <h5 className="mt-3">{t("logistics")}</h5>
              <p>{t("transportation_solutions")}</p>
            </div>
          </section>

          <section className="my-5">
            <h2 className="text-center mb-5">{t("what_people_say")}</h2>
            <div className="container">
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-icon">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <div className="timeline-content">
                    <h5>Step 1</h5>
                    <p>{t("step_1")}</p>
                  </div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-icon">
                    <i className="fas fa-edit"></i>
                  </div>
                  <div className="timeline-content">
                    <h5>Step 2</h5>
                    <p>{t("step_2")}</p>
                  </div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-icon">
                    <i className="fas fa-tags"></i>
                  </div>
                  <div className="timeline-content">
                    <h5>Step 3</h5>
                    <p>{t("step_3")}</p>
                  </div>
                </div>
                <div className="timeline-item">
                  <div className="timeline-icon">
                    <i className="fas fa-paper-plane"></i>
                  </div>
                  <div className="timeline-content">
                    <h5>Step 4</h5>
                    <p>{t("step_4")}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* <section className="bg-light py-5">
            <div className="container">
              <h2 className="text-center mb-4">What People Say</h2>
              <div className="row">
                <div className="col-md-6">
                  <div className="card shadow-sm mb-4">
                    <div className="card-body">
                      <blockquote className="blockquote">
                        <p>
                          "The ease of the digital solution is a fundamental
                          pillar of sustainability for small farmers."
                        </p>
                        <footer className="blockquote-footer">
                          Vasco Correia
                        </footer>
                      </blockquote>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card shadow-sm mb-4">
                    <div className="card-body">
                      <blockquote className="blockquote">
                        <p>
                          "Practical to use and very clear platform with a sober
                          but effective design."
                        </p>
                        <footer className="blockquote-footer">
                          Christine Bonnet
                        </footer>
                      </blockquote>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section> */}

        <footer className="bg-dark text-white text-center py-3">
          <p>{t("footer_message")}</p>
        </footer>
      </div>
    </>
  );
}

export default Home;
