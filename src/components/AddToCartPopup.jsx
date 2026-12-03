import React from "react";

function AddToCartPopup({
  item,
  onClose,
  onViewCart,
  onContinueShopping,
}) {
  if (!item) {
    return null;
  }

  return (
    <div style={styles.overlay}>

      <div style={styles.card}>

        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={onClose}
          style={styles.closeButton}
        >
          ×
        </button>

        {/* SUCCESS ICON */}
        <div style={styles.successCircle}>
          ✓
        </div>

        {/* TITLE */}
        <h2 style={styles.title}>
          Added to Cart!
        </h2>

        <p style={styles.subtitle}>
          Your item has been successfully added to
          your shopping cart.
        </p>

        {/* ITEM */}
        <div style={styles.itemBox}>

          <div style={styles.imageBox}>
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                style={styles.image}
              />
            ) : (
              <div style={styles.noImage}>
                ✦
              </div>
            )}
          </div>

          <div style={styles.itemDetails}>

            <h3 style={styles.itemName}>
              {item.name}
            </h3>

            <p style={styles.itemDescription}>
              {item.description ||
                "Freshly prepared with carefully selected ingredients."}
            </p>

            <strong style={styles.price}>
              ₹{item.price}
            </strong>

          </div>

        </div>

        {/* BUTTONS */}
        <div style={styles.buttons}>

          {/* CONTINUE SHOPPING */}
          <button
            type="button"
            onClick={() => {
              if (typeof onContinueShopping === "function") {
                onContinueShopping();
              }
            }}
            style={styles.continueButton}
          >
            Continue Shopping
          </button>

          {/* VIEW CART */}
          <button
            type="button"
            onClick={() => {
              if (typeof onViewCart === "function") {
                onViewCart();
              }
            }}
            style={styles.cartButton}
          >
            View Cart
          </button>

        </div>

      </div>

    </div>
  );
}


const styles = {

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(35, 15, 18, 0.58)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 9999,
  },

  card: {
    width: "100%",
    maxWidth: "500px",
    background: "#fffdf8",
    borderRadius: "14px",
    padding: "32px",
    position: "relative",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
    border: "1px solid #e2d2ae",
    textAlign: "center",
  },

  closeButton: {
    position: "absolute",
    top: "12px",
    right: "15px",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "none",
    background: "#f3ead9",
    color: "#4b252b",
    fontSize: "25px",
    lineHeight: "30px",
    cursor: "pointer",
  },

  successCircle: {
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: "#3E5A43",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    fontSize: "30px",
    fontWeight: "700",
  },

  title: {
    margin: "0 0 8px",
    color: "#3B171C",
    fontFamily: "Georgia, serif",
    fontSize: "28px",
  },

  subtitle: {
    margin: "0 auto 24px",
    color: "#725B48",
    fontSize: "14px",
    lineHeight: "1.6",
    maxWidth: "380px",
  },

  itemBox: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    textAlign: "left",
    background: "#f8f1e3",
    border: "1px solid #e3d4b5",
    borderRadius: "10px",
    padding: "14px",
    marginBottom: "25px",
  },

  imageBox: {
    width: "90px",
    height: "90px",
    flexShrink: 0,
    borderRadius: "8px",
    overflow: "hidden",
    background: "#eadfc9",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  noImage: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#C9A85D",
    fontSize: "28px",
  },

  itemDetails: {
    flex: 1,
    minWidth: 0,
  },

  itemName: {
    margin: "0 0 6px",
    color: "#3B171C",
    fontFamily: "Georgia, serif",
    fontSize: "18px",
  },

  itemDescription: {
    margin: "0 0 8px",
    color: "#765F4D",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  price: {
    color: "#741F31",
    fontSize: "18px",
    fontWeight: "700",
  },

  buttons: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  continueButton: {
    flex: "1 1 180px",
    padding: "13px 16px",
    borderRadius: "7px",
    border: "1px solid #741F31",
    background: "#fffdf8",
    color: "#741F31",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  cartButton: {
    flex: "1 1 180px",
    padding: "13px 16px",
    borderRadius: "7px",
    border: "1px solid #741F31",
    background: "#741F31",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

};


export default AddToCartPopup;