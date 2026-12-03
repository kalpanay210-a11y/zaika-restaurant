import React from "react";

function MenuItemCard({ item, onAddToCart }) {
  const getImagePath = () => {
    if (!item || !item.image) {
      return "/images/no-food-image.jpg";
    }

    const image = String(item.image).trim();

    // Agar already full URL hai
    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    // Important:
    // MySQL se sirf filename aa raha hai
    // Example: Paneer_Pizza.jpg
    return image.startsWith("/") ? image : `/${image}`;
  };

  const imagePath = getImagePath();

  return (
    <div style={styles.card} className="zaika-menu-card">

      {/* ================= FOOD IMAGE ================= */}
      <div style={styles.imgContainer}>

        <img
          src={imagePath}
          alt={item?.name || "Food"}
          style={styles.image}
          onError={(e) => {
            console.error(
              "IMAGE NOT FOUND:",
              item?.name,
              "=>",
              imagePath
            );

            // Broken image icon baar-baar nahi aayega
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/no-food-image.jpg";
          }}
        />

        <div style={styles.imageOverlay}></div>

        <span style={styles.badge}>
          ✦ Chef's Selection
        </span>

      </div>

      {/* ================= DETAILS ================= */}
      <div style={styles.details}>

        <h3 style={styles.title}>
          {item?.name}
        </h3>

        <div style={styles.goldLine}>
          <span>✦</span>
        </div>

        <p style={styles.description}>
          {item?.description ||
            "Freshly prepared with carefully selected ingredients and the signature taste of Zaika."}
        </p>

        {/* ================= FOOTER ================= */}
        <div style={styles.footer}>

          <div>
            <span style={styles.priceLabel}>
              PRICE
            </span>

            <div style={styles.price}>
              ₹{Number(item?.price || 0)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(item)}
            style={styles.addBtn}
            className="zaika-add-btn"
          >
            <span style={styles.plus}>
              +
            </span>

            Add to Order
          </button>

        </div>

      </div>

      <style>
        {`
          .zaika-menu-card {
            transition: transform 0.25s ease,
                        box-shadow 0.25s ease;
          }

          .zaika-menu-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 30px rgba(59, 23, 28, 0.18);
          }

          .zaika-add-btn {
            transition: all 0.2s ease;
          }

          .zaika-add-btn:hover {
            transform: translateY(-2px);
            opacity: 0.92;
          }
        `}
      </style>

    </div>
  );
}

const styles = {

  card: {
    background: "#fffdf8",
    borderRadius: "18px",
    overflow: "hidden",
    border: "1px solid #eadfc8",
    boxShadow: "0 6px 18px rgba(59, 23, 28, 0.10)",
    height: "100%",
  },

  imgContainer: {
    position: "relative",
    width: "100%",
    height: "245px",
    overflow: "hidden",
    background: "#eee5d5",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  imageOverlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(to top, rgba(0,0,0,0.35), transparent 45%)",
    pointerEvents: "none",
  },

  badge: {
    position: "absolute",
    top: "14px",
    right: "14px",
    background: "#3B171C",
    color: "#C9A85D",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.5px",
  },

  details: {
    padding: "20px",
  },

  title: {
    margin: "0",
    color: "#3B171C",
    fontSize: "21px",
    fontWeight: "700",
    lineHeight: "1.3",
  },

  goldLine: {
    color: "#C9A85D",
    margin: "8px 0",
    fontSize: "14px",
  },

  description: {
    color: "#6f6257",
    fontSize: "14px",
    lineHeight: "1.6",
    margin: "8px 0 18px",
  },

  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },

  priceLabel: {
    display: "block",
    color: "#8b7b6b",
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "1px",
  },

  price: {
    color: "#3B171C",
    fontSize: "22px",
    fontWeight: "800",
    marginTop: "2px",
  },

  addBtn: {
    border: "none",
    background: "#3B171C",
    color: "#fff9f0",
    padding: "11px 15px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "7px",
    whiteSpace: "nowrap",
  },

  plus: {
    fontSize: "19px",
    lineHeight: "1",
    color: "#C9A85D",
  },
};

export default MenuItemCard;