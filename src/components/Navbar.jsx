import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Navbar({
  cartCount = 0,
  onOpenCart = () => {},
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const loggedInUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("zaikaLoggedInUser") || "null"
      );
    } catch (error) {
      return null;
    }
  })();

  const isLoggedIn = !!loggedInUser;

  const navItems = [
    {
      label: "Home",
      path: "/",
    },
    {
      label: "Menu",
      path: "/menu",
    },
    {
      label: "Gallery",
      path: "/gallery",
    },
    {
      label: "Booking",
      path: "/booking",
    },
    {
      label: "Party Booking",
      path: "/party-booking",
    },
    {
      label: "Reviews",
      path: "/reviews",
    },
    {
      label: "Contact",
      path: "/contact",
    },
    {
      label: "My Orders",
      path: "/orders",
    },
  ];

  const handleNavigation = () => {
    setMenuOpen(false);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleProfile = () => {
    setMenuOpen(false);

    if (isLoggedIn) {
      navigate("/profile");
    } else {
      navigate("/login");
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("zaikaLoggedInUser");

    setMenuOpen(false);

    navigate("/");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    window.location.reload();
  };

  return (
    <>
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 2000,
          background: "#542b2b",
          borderBottom: "2px solid #c8a45d",
          boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "12px 25px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >

          {/* =========================
              LOGO
          ========================= */}

          <Link
            to="/"
            onClick={handleNavigation}
            style={{
              textDecoration: "none",
              color: "#fff8eb",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              minWidth: "150px",
            }}
          >
            <div
              style={{
                width: "42px",
                height: "42px",
                border: "1px solid #d8bd78",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#d8bd78",
                fontSize: "18px",
              }}
            >
              ✦
            </div>

            <div>
              <div
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "21px",
                  fontWeight: "600",
                  lineHeight: "1",
                }}
              >
                Zaika
              </div>

              <div
                style={{
                  color: "#d8bd78",
                  fontSize: "9px",
                  letterSpacing: "2px",
                  marginTop: "4px",
                }}
              >
                RESTAURANT
              </div>
            </div>
          </Link>


          {/* =========================
              DESKTOP NAVIGATION
          ========================= */}

          <div
            className="zaika-desktop-nav"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              flex: 1,
              flexWrap: "wrap",
            }}
          >

            {navItems.map((item) => {

              const isActive =
                location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleNavigation}
                  style={{
                    position: "relative",
                    textDecoration: "none",
                    color: isActive
                      ? "#d8bd78"
                      : "#fff8eb",
                    padding: "10px 9px",
                    fontSize: "12px",
                    fontWeight: isActive
                      ? "700"
                      : "500",
                    whiteSpace: "nowrap",
                    transition: "0.2s",
                  }}
                >
                  {item.label}

                  {isActive && (
                    <span
                      style={{
                        position: "absolute",
                        left: "9px",
                        right: "9px",
                        bottom: "3px",
                        height: "2px",
                        background: "#d8bd78",
                      }}
                    />
                  )}
                </Link>
              );
            })}

          </div>


          {/* =========================
              RIGHT SIDE
          ========================= */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >

            {/* CART */}

            <button
              type="button"
              onClick={onOpenCart}
              style={{
                position: "relative",
                border: "1px solid #d8bd78",
                background: "transparent",
                color: "#fff8eb",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "17px",
              }}
              title="Cart"
            >
              🛒

              {cartCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    minWidth: "19px",
                    height: "19px",
                    borderRadius: "50%",
                    background: "#d8bd78",
                    color: "#542b2b",
                    fontSize: "10px",
                    fontWeight: "800",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 3px",
                    boxSizing: "border-box",
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>


            {/* PROFILE */}

            <button
              type="button"
              onClick={handleProfile}
              style={{
                border: "1px solid #d8bd78",
                background: "transparent",
                color: "#fff8eb",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "17px",
              }}
              title={
                isLoggedIn
                  ? "Profile"
                  : "Login"
              }
            >
              👤
            </button>


            {/* MOBILE MENU */}

            <button
              type="button"
              onClick={() =>
                setMenuOpen(!menuOpen)
              }
              className="zaika-mobile-menu-button"
              style={{
                display: "none",
                border: "1px solid #d8bd78",
                background: "transparent",
                color: "#fff8eb",
                width: "40px",
                height: "40px",
                cursor: "pointer",
                fontSize: "20px",
              }}
            >
              ☰
            </button>

          </div>

        </div>


        {/* =========================
            MOBILE NAVIGATION
        ========================= */}

        {menuOpen && (
          <div
            style={{
              background: "#461f24",
              borderTop: "1px solid rgba(216,189,120,0.3)",
              padding: "10px 20px 20px",
            }}
            className="zaika-mobile-menu"
          >

            {navItems.map((item) => {

              const isActive =
                location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleNavigation}
                  style={{
                    display: "block",
                    textDecoration: "none",
                    color: isActive
                      ? "#d8bd78"
                      : "#fff8eb",
                    padding: "12px 8px",
                    borderBottom:
                      "1px solid rgba(255,255,255,0.08)",
                    fontSize: "14px",
                    fontWeight: isActive
                      ? "700"
                      : "500",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}


            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: "100%",
                  marginTop: "12px",
                  padding: "12px",
                  border: "1px solid #d8bd78",
                  background: "transparent",
                  color: "#fff8eb",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Logout
              </button>
            )}

          </div>
        )}

      </nav>


      {/* =========================
          RESPONSIVE CSS
      ========================= */}

      <style>
        {`
          @media (max-width: 1100px) {

            .zaika-desktop-nav {
              display: none !important;
            }

            .zaika-mobile-menu-button {
              display: block !important;
            }

          }

          @media (min-width: 1101px) {

            .zaika-mobile-menu {
              display: none !important;
            }

          }

          @media (max-width: 600px) {

            nav > div {
              padding-left: 14px !important;
              padding-right: 14px !important;
            }

          }
        `}
      </style>

    </>
  );
}

export default Navbar;