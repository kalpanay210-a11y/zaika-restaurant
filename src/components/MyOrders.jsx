import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";


// =========================
// FORMAT BACKEND DATE
// =========================

const formatBackendDate = (dateValue) => {

  if (!dateValue) {
    return {
      date: "Date not available",
      time: "",
    };
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return {
      date: "Date not available",
      time: "",
    };
  }

  const formattedDate =
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formattedTime =
    date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return {
    date: formattedDate,
    time: formattedTime,
  };
};


// =========================
// IMAGE PATH
// =========================

const getImagePath = (image) => {

  if (!image) {
    return "";
  }

  const imageValue = String(image).trim();

  if (
    imageValue.startsWith("http://") ||
    imageValue.startsWith("https://") ||
    imageValue.startsWith("data:")
  ) {
    return imageValue;
  }

  if (imageValue.startsWith("/")) {
    return imageValue;
  }

  return `/${imageValue}`;
};


// =========================
// MY ORDERS
// =========================

function MyOrders({ orders = [] }) {

  const [backendOrders, setBackendOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =========================
  // LOAD ORDERS FROM BACKEND
  // =========================

  useEffect(() => {

    const loadMyOrders = async () => {

      try {

        setLoading(true);

        setError("");


        // =========================
        // GET LOGGED-IN USER
        // =========================

        const savedUser =
          localStorage.getItem(
            "zaikaLoggedInUser"
          );


        if (!savedUser) {

          setBackendOrders([]);

          setLoading(false);

          return;
        }


        const loggedInUser =
          JSON.parse(savedUser);


        const customerId =
          Number(loggedInUser.id);


        if (
          !customerId ||
          Number.isNaN(customerId)
        ) {

          throw new Error(
            "Invalid customer ID."
          );
        }


        console.log(
          "My Orders - Customer ID:",
          customerId
        );


        // =========================
        // FETCH ORDERS
        // =========================

        const orderResponse =
          await fetch(
            `http://localhost:8080/restaurant-backend/api/order/customer/${customerId}`
          );


        if (!orderResponse.ok) {

          throw new Error(
            "Could not fetch orders."
          );
        }


        const ordersData =
          await orderResponse.json();


        console.log(
          "Orders received from backend:",
          ordersData
        );


        // =========================
        // FETCH ORDER ITEMS
        // =========================

        const orderItemResponse =
          await fetch(
            "http://localhost:8080/restaurant-backend/api/order-item"
          );


        let orderItemsData = [];


        if (orderItemResponse.ok) {

          orderItemsData =
            await orderItemResponse.json();

          console.log(
            "Order items received:",
            orderItemsData
          );
        }


        // =========================
        // FETCH MENU
        // =========================

        const menuResponse =
          await fetch(
            "http://localhost:8080/restaurant-backend/api/menu"
          );


        let menuData = [];


        if (menuResponse.ok) {

          menuData =
            await menuResponse.json();

          console.log(
            "Menu received:",
            menuData
          );
        }


        // =========================
        // LOCAL STORAGE
        // =========================

        let savedOrders = [];


        try {

          savedOrders = JSON.parse(
            localStorage.getItem(
              "zaikaOrders"
            ) || "[]"
          );

        } catch (storageError) {

          savedOrders = [];
        }


        // =========================
        // FORMAT BACKEND ORDERS
        // =========================

        const formattedOrders =
          Array.isArray(ordersData)
            ? ordersData.map((order) => {

                const orderId =
                  Number(order.id);


                // -------------------------
                // FIND ORDER ITEMS
                // -------------------------

                const currentOrderItems =
                  Array.isArray(orderItemsData)
                    ? orderItemsData.filter(
                        (item) =>
                          Number(item.orderId) ===
                          orderId
                      )
                    : [];


                // -------------------------
                // CONVERT ORDER ITEMS
                // -------------------------

                const formattedItems =
                  currentOrderItems.map(
                    (orderItem) => {

                      const menuItem =
                        Array.isArray(menuData)
                          ? menuData.find(
                              (menu) =>
                                Number(menu.id) ===
                                Number(
                                  orderItem.menuId
                                )
                            )
                          : null;


                      return {

                        id:
                          orderItem.id,

                        menuId:
                          orderItem.menuId,

                        name:
                          menuItem?.name ||
                          `Menu Item #${orderItem.menuId}`,

                        image:
                          getImagePath(
                            menuItem?.image
                          ),

                        quantity:
                          Number(
                            orderItem.quantity || 1
                          ),

                        price:
                          Number(
                            orderItem.price || 0
                          ),

                        totalPrice:
                          Number(
                            orderItem.totalPrice || 0
                          ),

                      };
                    }
                  );


                // -------------------------
                // FIND LOCAL ORDER
                // -------------------------

                const localOrder =
                  savedOrders.find(
                    (savedOrder) =>
                      Number(
                        savedOrder.backendOrderId
                      ) === orderId
                  );


                // -------------------------
                // DATE
                // -------------------------

                const formattedDate =
                  formatBackendDate(
                    order.orderDate
                  );


                return {

                  id:
                    `ZAIKA-${orderId}`,

                  backendOrderId:
                    orderId,

                  date:
                    formattedDate.date,

                  time:
                    formattedDate.time,

                  status:
                    order.status ||
                    "Confirmed",

                  grandTotal:
                    Number(
                      order.totalAmount || 0
                    ),

                  paymentMethod:
                    localOrder?.paymentMethod ||
                    "COD",

                  shippingAddress:
                    order.shippingAddress ||
                    "",

                  customer:
                    localOrder?.customer ||
                    null,

                  items:
                    formattedItems,

                };

              })
            : [];


        setBackendOrders(
          formattedOrders
        );


      } catch (backendError) {

        console.error(
          "My Orders Backend Error:",
          backendError
        );


        setError(
          "Backend orders could not be loaded."
        );


        // =========================
        // FALLBACK LOCAL ORDERS
        // =========================

        try {

          const savedOrders =
            JSON.parse(
              localStorage.getItem(
                "zaikaOrders"
              ) || "[]"
            );


          if (
            Array.isArray(savedOrders) &&
            savedOrders.length > 0
          ) {

            setBackendOrders(
              savedOrders
            );

          } else if (
            Array.isArray(orders)
          ) {

            setBackendOrders(
              orders
            );
          }

        } catch (storageError) {

          setBackendOrders(
            Array.isArray(orders)
              ? orders
              : []
          );
        }

      } finally {

        setLoading(false);
      }
    };


    loadMyOrders();

  }, [orders]);


  // =========================
  // ORDERS TO DISPLAY
  // =========================

  const finalOrders =
    Array.isArray(backendOrders)
      ? backendOrders
      : [];


  // =========================
  // LOADING
  // =========================

  if (loading) {

    return (

      <div
        style={{
          minHeight: "100vh",
          background: "#f8f3ea",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          color: "#542b2b",
          fontFamily: "Georgia, serif",
          fontSize: "22px",
        }}
      >

        Loading your orders...

      </div>

    );
  }


  return (

    <div
      style={{
        minHeight: "100vh",
        background: "#f8f3ea",
        color: "#3d3028",
      }}
    >

      {/* =========================
          HERO
      ========================= */}

      <section
        style={{
          background:
            "linear-gradient(rgba(55,31,27,0.82), rgba(55,31,27,0.82)), url('/Paneerbutter.jpeg') center/cover",
          padding: "70px 20px",
          textAlign: "center",
        }}
      >

        <div
          style={{
            color: "#d2ae63",
            fontSize: "13px",
            letterSpacing: "4px",
            fontWeight: "600",
            marginBottom: "12px",
          }}
        >
          ✦ YOUR ZAIKA ✦
        </div>


        <h1
          style={{
            color: "#fff8eb",
            fontFamily: "Georgia, serif",
            fontSize: "clamp(38px, 6vw, 58px)",
            fontWeight: "500",
            margin: "0 0 15px",
          }}
        >
          My Orders
        </h1>


        <p
          style={{
            color: "#e8dccb",
            margin: 0,
            lineHeight: "1.7",
          }}
        >
          View your recent Zaika Express orders.
        </p>

      </section>


      {/* =========================
          ORDERS
      ========================= */}

      <section
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: "55px 20px 80px",
        }}
      >

        {error && (
          <div
            style={{
              background: "#fff4e5",
              border: "1px solid #e2c78f",
              color: "#75552d",
              padding: "12px 15px",
              marginBottom: "20px",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}


        <div
          style={{
            marginBottom: "25px",
            color: "#75675d",
            fontSize: "14px",
          }}
        >
          Showing{" "}
          <strong>
            {finalOrders.length}
          </strong>{" "}
          {finalOrders.length === 1
            ? "order"
            : "orders"}
        </div>


        {/* =========================
            NO ORDERS
        ========================= */}

        {finalOrders.length === 0 ? (

          <div
            style={{
              background: "#fffaf2",
              border: "1px solid #ddcba7",
              textAlign: "center",
              padding: "60px 25px",
              boxShadow:
                "0 8px 25px rgba(70, 48, 30, 0.07)",
            }}
          >

            <div
              style={{
                fontSize: "42px",
                color: "#a88745",
                marginBottom: "15px",
              }}
            >
              ✦
            </div>


            <h2
              style={{
                fontFamily: "Georgia, serif",
                color: "#542b2b",
                fontWeight: "500",
                fontSize: "30px",
                marginBottom: "12px",
              }}
            >
              No Orders Yet
            </h2>


            <p
              style={{
                color: "#75675d",
                marginBottom: "25px",
              }}
            >
              Your delicious Zaika journey starts
              with your first order.
            </p>


            <Link
              to="/menu"
              style={{
                display: "inline-block",
                background: "#542b2b",
                color: "#fff8eb",
                padding: "13px 28px",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              Explore Menu
            </Link>

          </div>

        ) : (

          <>
            {/* =========================
                ORDER CARDS
            ========================= */}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "22px",
              }}
            >

              {finalOrders.map(
                (order, index) => (

                  <div
                    key={
                      order.backendOrderId ||
                      order.id ||
                      index
                    }
                    style={{
                      background: "#fffaf2",
                      border: "1px solid #ddcba7",
                      padding: "30px",
                      boxShadow:
                        "0 8px 25px rgba(70, 48, 30, 0.07)",
                    }}
                  >

                    {/* =========================
                        ORDER HEADER
                    ========================= */}

                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems: "center",
                        gap: "15px",
                        flexWrap: "wrap",
                        borderBottom:
                          "1px solid #eadfc9",
                        paddingBottom: "18px",
                        marginBottom: "25px",
                      }}
                    >

                      <div>

                        <div
                          style={{
                            color: "#a88745",
                            fontSize: "11px",
                            letterSpacing: "2px",
                            marginBottom: "5px",
                          }}
                        >
                          ORDER ID
                        </div>


                        <strong
                          style={{
                            color: "#542b2b",
                            fontSize: "18px",
                          }}
                        >
                          #
                          {order.id ||
                            order.orderId ||
                            `ZAIKA-${index + 1001}`}
                        </strong>

                      </div>


                      <div
                        style={{
                          background: "#e7f0e7",
                          color: "#36533f",
                          padding: "9px 16px",
                          fontSize: "12px",
                          fontWeight: "700",
                        }}
                      >
                        {order.status ||
                          "Confirmed"}
                      </div>

                    </div>


                    {/* =========================
                        ORDER INFO
                    ========================= */}

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "20px",
                        marginBottom: "25px",
                      }}
                    >

                      {/* DATE */}

                      <div>

                        <span
                          style={{
                            color: "#a88745",
                            fontSize: "11px",
                            letterSpacing: "1.5px",
                          }}
                        >
                          ORDER DATE
                        </span>


                        <div
                          style={{
                            color: "#542b2b",
                            marginTop: "6px",
                            fontWeight: "600",
                          }}
                        >
                          {order.date ||
                            "Date not available"}
                        </div>


                        {order.time && (
                          <div
                            style={{
                              color: "#75675d",
                              fontSize: "13px",
                              marginTop: "4px",
                            }}
                          >
                            {order.time}
                          </div>
                        )}

                      </div>


                      {/* PAYMENT */}

                      <div>

                        <span
                          style={{
                            color: "#a88745",
                            fontSize: "11px",
                            letterSpacing: "1.5px",
                          }}
                        >
                          PAYMENT
                        </span>


                        <div
                          style={{
                            color: "#542b2b",
                            marginTop: "6px",
                            fontWeight: "600",
                          }}
                        >
                          {order.paymentMethod ||
                            "Cash on Delivery"}
                        </div>

                      </div>


                      {/* TOTAL */}

                      <div>

                        <span
                          style={{
                            color: "#a88745",
                            fontSize: "11px",
                            letterSpacing: "1.5px",
                          }}
                        >
                          TOTAL
                        </span>


                        <div
                          style={{
                            color: "#542b2b",
                            marginTop: "6px",
                            fontWeight: "700",
                            fontSize: "19px",
                          }}
                        >
                          ₹
                          {Number(
                            order.grandTotal ||
                            order.totalAmount ||
                            order.total ||
                            0
                          ).toFixed(2)}
                        </div>

                      </div>

                    </div>


                    {/* =========================
                        ORDERED ITEMS
                    ========================= */}

                    <div>

                      <div
                        style={{
                          color: "#542b2b",
                          fontFamily: "Georgia, serif",
                          fontSize: "22px",
                          marginBottom: "15px",
                        }}
                      >
                        Ordered Items
                      </div>


                      {(order.items || [])
                        .length === 0 ? (

                        <p
                          style={{
                            color: "#75675d",
                            fontSize: "14px",
                          }}
                        >
                          Order item details
                          are not available.
                        </p>

                      ) : (

                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                          }}
                        >

                          {order.items.map(
                            (item, itemIndex) => (

                              <div
                                key={
                                  item.id ||
                                  item.menuId ||
                                  itemIndex
                                }
                                style={{
                                  display: "flex",
                                  justifyContent:
                                    "space-between",
                                  alignItems:
                                    "center",
                                  gap: "15px",
                                  background:
                                    "#f5eee2",
                                  padding:
                                    "15px 18px",
                                  flexWrap:
                                    "wrap",
                                }}
                              >

                                <div
                                  style={{
                                    display: "flex",
                                    alignItems:
                                      "center",
                                    gap: "15px",
                                  }}
                                >

                                  {item.image && (
                                    <img
                                      src={
                                        item.image
                                      }
                                      alt={
                                        item.name ||
                                        "Food Item"
                                      }
                                      style={{
                                        width:
                                          "68px",
                                        height:
                                          "68px",
                                        objectFit:
                                          "cover",
                                        borderRadius:
                                          "2px",
                                      }}
                                    />
                                  )}


                                  <div>

                                    <strong
                                      style={{
                                        color:
                                          "#542b2b",
                                        fontSize:
                                          "16px",
                                      }}
                                    >
                                      {item.name ||
                                        "Food Item"}
                                    </strong>


                                    <div
                                      style={{
                                        color:
                                          "#75675d",
                                        fontSize:
                                          "13px",
                                        marginTop:
                                          "5px",
                                      }}
                                    >
                                      Quantity:{" "}
                                      {item.quantity ||
                                        1}
                                    </div>

                                  </div>

                                </div>


                                <div
                                  style={{
                                    color:
                                      "#542b2b",
                                    fontWeight:
                                      "700",
                                    fontSize:
                                      "16px",
                                  }}
                                >
                                  ₹
                                  {Number(
                                    item.totalPrice ||
                                    Number(
                                      item.price || 0
                                    ) *
                                      Number(
                                        item.quantity ||
                                          1
                                      )
                                  ).toFixed(2)}
                                </div>

                              </div>

                            )
                          )}

                        </div>

                      )}

                    </div>


                    {/* =========================
                        DELIVERY DETAILS
                    ========================= */}

                    {(order.customer ||
                      order.shippingAddress) && (

                      <div
                        style={{
                          marginTop: "25px",
                          paddingTop: "22px",
                          borderTop:
                            "1px solid #eadfc9",
                        }}
                      >

                        <div
                          style={{
                            color: "#542b2b",
                            fontFamily:
                              "Georgia, serif",
                            fontSize: "20px",
                            marginBottom: "10px",
                          }}
                        >
                          Delivery Details
                        </div>


                        <p
                          style={{
                            color: "#75675d",
                            lineHeight: "1.8",
                            margin: 0,
                            fontSize: "14px",
                          }}
                        >

                          {order.customer?.name && (
                            <>
                              {order.customer.name}
                              <br />
                            </>
                          )}


                          {order.customer?.mobile && (
                            <>
                              {order.customer.mobile}
                              <br />
                            </>
                          )}


                          {order.shippingAddress ||
                            [
                              order.customer?.address,
                              order.customer?.city,
                              order.customer?.pincode,
                            ]
                              .filter(Boolean)
                              .join(", ")}

                        </p>

                      </div>

                    )}

                  </div>

                )
              )}

            </div>


            {/* =========================
                ORDER MORE FOOD
            ========================= */}

            <div
              style={{
                textAlign: "center",
                marginTop: "35px",
              }}
            >

              <Link
                to="/menu"
                style={{
                  display: "inline-block",
                  background: "#542b2b",
                  color: "#fff8eb",
                  padding: "14px 30px",
                  textDecoration: "none",
                  fontWeight: "600",
                }}
              >
                Order More Food
              </Link>

            </div>

          </>

        )}

      </section>

    </div>
  );
}


export default MyOrders;