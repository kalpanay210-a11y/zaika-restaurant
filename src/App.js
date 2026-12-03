import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Home from "./components/Home.jsx";
import Menu from "./components/Menu.jsx";
import Gallery from "./components/Gallery.jsx";
import Contact from "./components/Contact.jsx";
import Feedback from "./components/Feedback.jsx";
import Booking from "./components/Booking.jsx";
import PartyBooking from "./components/PartyBooking.jsx";

import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Profile from "./components/Profile.jsx";
import MyOrders from "./components/MyOrders.jsx";

import CartModal from "./components/CartModal.jsx";
import CheckoutModal from "./components/CheckoutModal.jsx";
import OrderSuccess from "./components/OrderSuccess.jsx";
import AddToCartPopup from "./components/AddToCartPopup.jsx";
import CookieConsent from "./components/CookieConsent.jsx";
import Footer from "./components/Footer.jsx";

import "./App.css";

function App() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [showAddPopup, setShowAddPopup] = useState(false);

  const [orders, setOrders] = useState(() => {
    try {
      const savedOrders = localStorage.getItem("zaikaOrders");
      return savedOrders ? JSON.parse(savedOrders) : [];
    } catch (error) {
      return [];
    }
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("zaikaLoggedInUser") !== null;
  });

  const [lastOrder, setLastOrder] = useState(null);

  /* =========================
     LOGIN STATUS
  ========================= */

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(
        localStorage.getItem("zaikaLoggedInUser") !== null
      );
    };

    checkLogin();

    window.addEventListener("storage", checkLogin);

    return () => {
      window.removeEventListener("storage", checkLogin);
    };
  }, []);

  /* =========================
     ADD TO CART
  ========================= */

  const handleAddToCart = (item) => {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return previousItems.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
              }
            : cartItem
        );
      }

      return [
        ...previousItems,
        {
          ...item,
          quantity: 1,
        },
      ];
    });

    setSelectedItem(item);
    setShowAddPopup(true);
  };

  /* =========================
     INCREASE
  ========================= */

  const handleIncrease = (id) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  /* =========================
     DECREASE
  ========================= */

  const handleDecrease = (id) => {
    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  /* =========================
     REMOVE
  ========================= */

  const handleRemove = (id) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.id !== id)
    );
  };

  /* =========================
     OPEN CART
  ========================= */

  const handleOpenCart = () => {
    setShowCart(true);
  };

  /* =========================
     CHECKOUT
  ========================= */

  const handleCheckout = () => {
    setShowCart(false);

    const savedUser = localStorage.getItem(
      "zaikaLoggedInUser"
    );

    if (!savedUser) {
      navigate("/login");
      return;
    }

    setIsLoggedIn(true);
    setShowCheckout(true);
  };

  /* =========================
     LOGIN SUCCESS
  ========================= */

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    navigate("/");
  };

  /* =========================
     REGISTER SUCCESS
  ========================= */

  const handleRegisterSuccess = () => {
    navigate("/login");
  };

  /* =========================
     PLACE ORDER
  ========================= */

  const handlePlaceOrder = async (orderDetails) => {
    console.log("=================================");
    console.log("PLACE ORDER STARTED");
    console.log("Order Details:", orderDetails);
    console.log("=================================");

    try {
      /* -------------------------
         1. GET LOGGED-IN USER
      ------------------------- */

      const savedUser = localStorage.getItem(
        "zaikaLoggedInUser"
      );

      if (!savedUser) {
        alert("Please login before placing your order.");
        setShowCheckout(false);
        navigate("/login");
        return;
      }

      const loggedInUser = JSON.parse(savedUser);

      console.log("Logged-in User:", loggedInUser);

      const customerId = Number(loggedInUser.id);

      console.log("Customer ID:", customerId);

      if (!customerId || Number.isNaN(customerId)) {
        alert(
          "Invalid customer ID. Please login again."
        );
        return;
      }

      /* -------------------------
         2. CREATE SHIPPING ADDRESS
      ------------------------- */

      const shippingAddress = [
        orderDetails.customer?.address,
        orderDetails.customer?.city,
        orderDetails.customer?.pincode,
      ]
        .filter(Boolean)
        .join(", ");

      /* -------------------------
         3. CREATE ORDER DATA
      ------------------------- */

      const orderData = {
        customer_id: customerId,
        orderDate: new Date().toISOString(),
        totalAmount: Number(orderDetails.grandTotal),
        status: "Confirmed",
        shippingAddress: shippingAddress,
        createdAt: new Date().toISOString(),
      };

      console.log("ORDER DATA SENT TO BACKEND:");
      console.log(orderData);

      /* -------------------------
         4. SEND ORDER TO SPRING
      ------------------------- */

      const orderResponse = await fetch(
        "http://localhost:8080/restaurant-backend/api/order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(orderData),
        }
      );

      console.log(
        "Order API Status:",
        orderResponse.status
      );

      console.log(
        "Order API OK:",
        orderResponse.ok
      );

      /* -------------------------
         5. READ BACKEND RESPONSE
      ------------------------- */

      const orderResponseText =
        await orderResponse.text();

      console.log(
        "Order API Response:",
        orderResponseText
      );

      if (!orderResponse.ok) {
        throw new Error(
          `Order API failed. Status: ${orderResponse.status}. Response: ${orderResponseText}`
        );
      }

      if (!orderResponseText.trim()) {
        throw new Error(
          "Backend did not return an Order ID."
        );
      }

      const orderId = Number(
        orderResponseText.trim()
      );

      console.log(
        "GENERATED ORDER ID:",
        orderId
      );

      if (!orderId || Number.isNaN(orderId)) {
        throw new Error(
          `Invalid Order ID received from backend: ${orderResponseText}`
        );
      }

      /* -------------------------
         6. SAVE ORDER ITEMS
      ------------------------- */

      for (const item of orderDetails.items) {
        const itemData = {
          orderId: orderId,
          menuId: Number(item.id),
          quantity: Number(item.quantity),
          price: Number(item.price),
          totalPrice:
            Number(item.price) *
            Number(item.quantity),
        };

        console.log(
          "ORDER ITEM SENT TO BACKEND:",
          itemData
        );

        const itemResponse = await fetch(
          "http://localhost:8080/restaurant-backend/api/order-item",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(itemData),
          }
        );

        console.log(
          "Order Item API Status:",
          itemResponse.status
        );

        const itemResponseText =
          await itemResponse.text();

        console.log(
          "Order Item Response:",
          itemResponseText
        );

        if (!itemResponse.ok) {
          throw new Error(
            `Order item "${item.name}" could not be saved.`
          );
        }
      }

      console.log(
        "ALL ORDER ITEMS SAVED SUCCESSFULLY"
      );

      /* -------------------------
         7. CREATE FRONTEND ORDER
      ------------------------- */

      const newOrder = {
        id: "ZAIKA-" + orderId,
        backendOrderId: orderId,
        date: new Date().toLocaleDateString(),
        status: "Confirmed",
        ...orderDetails,
      };

      /* -------------------------
         8. UPDATE ORDERS
      ------------------------- */

      const updatedOrders = [
        newOrder,
        ...orders,
      ];

      setOrders(updatedOrders);

      localStorage.setItem(
        "zaikaOrders",
        JSON.stringify(updatedOrders)
      );

      setLastOrder(newOrder);

      /* -------------------------
         9. CLEAR CART
      ------------------------- */

      setCartItems([]);

      /* -------------------------
         10. CLOSE CHECKOUT
      ------------------------- */

      setShowCheckout(false);

      /* -------------------------
         11. GO SUCCESS PAGE
      ------------------------- */

      console.log(
        "ORDER COMPLETED SUCCESSFULLY"
      );

      navigate("/order-success");

    } catch (error) {
      console.error(
        "================================="
      );

      console.error(
        "PLACE ORDER ERROR:",
        error
      );

      console.error(
        "================================="
      );

      alert(
        "Order place nahi ho saka.\n\n" +
        error.message
      );
    }
  };

  /* =========================
     CONTINUE SHOPPING
  ========================= */

  const handleContinueShopping = () => {
    navigate("/menu");
  };

  /* =========================
     CART COUNT
  ========================= */

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  return (
    <div className="app">

      <Navbar
        cartCount={cartCount}
        onOpenCart={handleOpenCart}
      />

      <main>
        <Routes>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/menu"
            element={
              <Menu
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/gallery"
            element={<Gallery />}
          />

          <Route
            path="/contact"
            element={<Contact />}
          />

          <Route
            path="/reviews"
            element={<Feedback />}
          />

          <Route
            path="/feedback"
            element={<Feedback />}
          />

          <Route
            path="/booking"
            element={<Booking />}
          />

          <Route
            path="/party-booking"
            element={<PartyBooking />}
          />

          <Route
            path="/login"
            element={
              <Login
                onLoginSuccess={handleLoginSuccess}
                onSwitchToRegister={() =>
                  navigate("/register")
                }
              />
            }
          />

          <Route
            path="/register"
            element={
              <Register
                onRegisterSuccess={
                  handleRegisterSuccess
                }
                onSwitchToLogin={() =>
                  navigate("/login")
                }
              />
            }
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/orders"
            element={
              <MyOrders
                orders={orders}
              />
            }
          />

          <Route
            path="/order-success"
            element={
              <OrderSuccess
                order={lastOrder}
                onContinueShopping={
                  handleContinueShopping
                }
              />
            }
          />

        </Routes>
      </main>

      <Footer />

      {/* CART */}

      {showCart && (
        <CartModal
          cartItems={cartItems}
          onClose={() =>
            setShowCart(false)
          }
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
          onRemove={handleRemove}
          onCheckout={handleCheckout}
        />
      )}

      {/* CHECKOUT */}

      {showCheckout && (
        <CheckoutModal
          cartItems={cartItems}
          onClose={() =>
            setShowCheckout(false)
          }
          onPlaceOrder={handlePlaceOrder}
          isLoggedIn={isLoggedIn}
          onLogin={() => {
            setShowCheckout(false);
            navigate("/login");
          }}
        />
      )}

      {/* ADD TO CART POPUP */}

      {showAddPopup && selectedItem && (
        <AddToCartPopup
          item={selectedItem}

          onClose={() => {
            setShowAddPopup(false);
          }}

          onViewCart={() => {
            setShowAddPopup(false);
            setShowCart(true);
          }}

          onContinueShopping={() => {
            setShowAddPopup(false);
            navigate("/menu");
          }}
        />
      )}

      <CookieConsent />

    </div>
  );
}

export default App;