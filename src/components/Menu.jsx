import React, { useCallback, useEffect, useMemo, useState } from "react";
import MenuItemCard from "./MenuItemCard";

function Menu({ onAddToCart = () => {} }) {
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [foodType, setFoodType] = useState("All");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // IMAGE PATH
  // All food images are directly inside public folder.
  // =========================================================
  const getImagePath = useCallback((item) => {
    if (!item || !item.image) {
      return "";
    }

    let image = String(item.image).trim();

    if (!image) {
      return "";
    }

    // Full external URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    // Remove starting slash if backend sends one
    if (image.startsWith("/")) {
      image = image.substring(1);
    }

    // Images are directly inside public folder
    return `${process.env.PUBLIC_URL}/${image}`;
  }, []);

  // =========================================================
  // LOAD MENU FROM SPRING BACKEND
  // =========================================================
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:8080/restaurant-backend/api/menu"
        );

        if (!response.ok) {
          throw new Error("Menu API failed");
        }

        const data = await response.json();

        console.log("MENU FROM MYSQL / BACKEND:", data);

        if (!Array.isArray(data)) {
          throw new Error("Invalid menu data");
        }

        const formattedData = data.map((item) => {
          const imagePath = getImagePath(item);

          console.log(
            "Dish:",
            item.name,
            "| DB Image:",
            item.image,
            "| Browser Image:",
            imagePath
          );

          return {
            ...item,
            id: item.id,
            name: item.name || "",
            category: item.category || "",
            type: item.type || "",
            description: item.description || "",
            price: Number(item.price) || 0,
            image: imagePath,
          };
        });

        console.log("FINAL MENU DATA:", formattedData);

        setMenuItems(formattedData);
      } catch (err) {
        console.error("Menu API Error:", err);

        setError(
          "Menu load nahi ho pa raha. Please check Spring backend."
        );

        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [getImagePath]);

  // =========================================================
  // CATEGORIES FROM DATABASE
  // =========================================================
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        menuItems
          .map((item) => String(item.category || "").trim())
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [menuItems]);

  // =========================================================
  // FILTER + SEARCH + SORT
  // =========================================================
  const filteredItems = useMemo(() => {
    let result = menuItems.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const itemName = String(item.name || "").toLowerCase();
      const itemDescription = String(
        item.description || ""
      ).toLowerCase();
      const itemCategory = String(
        item.category || ""
      ).toLowerCase();

      const matchesSearch =
        itemName.includes(searchText) ||
        itemDescription.includes(searchText) ||
        itemCategory.includes(searchText);

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesType =
        foodType === "All" || item.type === foodType;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesType
      );
    });

    if (sort === "low") {
      result = [...result].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sort === "high") {
      result = [...result].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    if (sort === "name") {
      result = [...result].sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      );
    }

    return result;
  }, [
    menuItems,
    search,
    category,
    foodType,
    sort,
  ]);

  // =========================================================
  // LOADING
  // =========================================================
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#fbf7ee",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          color: "#3B171C",
        }}
      >
        <div
          style={{
            fontSize: "45px",
            color: "#C9A85D",
            marginBottom: "15px",
          }}
        >
          ✦
        </div>

        <h2
          style={{
            fontFamily: "Georgia, serif",
            margin: 0,
          }}
        >
          Loading Our Royal Menu...
        </h2>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================
  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#fbf7ee",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "30px",
        }}
      >
        <div
          style={{
            maxWidth: "600px",
            width: "100%",
            background: "#fffdf8",
            padding: "40px",
            textAlign: "center",
            border: "1px solid #e1d3b8",
            borderRadius: "12px",
          }}
        >
          <div
            style={{
              fontSize: "45px",
              color: "#C9A85D",
              marginBottom: "15px",
            }}
          >
            ✦
          </div>

          <h2
            style={{
              color: "#3B171C",
              fontFamily: "Georgia, serif",
            }}
          >
            Menu Could Not Be Loaded
          </h2>

          <p
            style={{
              color: "#725B48",
              lineHeight: "1.6",
            }}
          >
            {error}
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN MENU
  // =========================================================
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#fbf7ee",
      }}
    >
      {/* =====================================================
          HERO
      ====================================================== */}
      <section
        style={{
          background:
            "linear-gradient(135deg, #3B171C, #641F2D, #3B171C)",
          color: "#FFF9F0",
          textAlign: "center",
          padding: "75px 20px",
          borderBottom: "3px solid #C9A85D",
        }}
      >
        <div
          style={{
            color: "#C9A85D",
            letterSpacing: "4px",
            fontSize: "13px",
            fontWeight: "700",
            marginBottom: "14px",
          }}
        >
          ✦ FROM OUR KITCHEN ✦
        </div>

        <h1
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "clamp(38px, 6vw, 64px)",
            margin: "0 0 15px",
          }}
        >
          Our Royal Menu
        </h1>

        <p
          style={{
            maxWidth: "700px",
            margin: "auto",
            color: "#F2DFC0",
            lineHeight: "1.8",
            fontSize: "15px",
          }}
        >
          A delicious collection of Indian classics,
          royal specialities, street food, desserts and
          international favourites.
        </p>
      </section>

      {/* =====================================================
          MENU SECTION
      ====================================================== */}
      <section
        style={{
          maxWidth: "1300px",
          margin: "auto",
          padding: "45px 20px 80px",
        }}
      >
        {/* ===================================================
            SEARCH + SORT
        ==================================================== */}
        <div
          style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            marginBottom: "25px",
          }}
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your favourite dish..."
            style={{
              flex: "1 1 320px",
              padding: "15px 18px",
              border: "1px solid #D7C79F",
              borderRadius: "8px",
              background: "#fffdf8",
              fontSize: "14px",
              outline: "none",
              color: "#3B171C",
            }}
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              padding: "15px 18px",
              border: "1px solid #D7C79F",
              borderRadius: "8px",
              background: "#fffdf8",
              fontSize: "14px",
              cursor: "pointer",
              color: "#3B171C",
            }}
          >
            <option value="default">Sort By</option>
            <option value="low">
              Price: Low to High
            </option>
            <option value="high">
              Price: High to Low
            </option>
            <option value="name">
              Name: A to Z
            </option>
          </select>
        </div>

        {/* ===================================================
            CATEGORY BUTTONS
        ==================================================== */}
        <div
          style={{
            display: "flex",
            gap: "9px",
            flexWrap: "wrap",
            marginBottom: "18px",
          }}
        >
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              style={{
                border:
                  category === item
                    ? "1px solid #741F31"
                    : "1px solid #D7C79F",

                background:
                  category === item
                    ? "#741F31"
                    : "#FFFDF8",

                color:
                  category === item
                    ? "#FFF9F0"
                    : "#5B4733",

                padding: "9px 15px",
                borderRadius: "20px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ===================================================
            FOOD TYPE
        ==================================================== */}
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "30px",
            flexWrap: "wrap",
          }}
        >
          {["All", "Veg", "Non-Veg"].map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFoodType(type)}
                style={{
                  padding: "9px 18px",
                  borderRadius: "5px",
                  border: "1px solid #C9A85D",

                  background:
                    foodType === type
                      ? "#3E5A43"
                      : "#FFFDF8",

                  color:
                    foodType === type
                      ? "#FFFFFF"
                      : "#3E5A43",

                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {type}
              </button>
            )
          )}
        </div>

        {/* ===================================================
            RESULT COUNT
        ==================================================== */}
        <div
          style={{
            color: "#725B48",
            fontSize: "14px",
            marginBottom: "25px",
          }}
        >
          Showing{" "}
          <strong>{filteredItems.length}</strong>{" "}
          dishes
        </div>

        {/* ===================================================
            FOOD CARDS
        ==================================================== */}
        {filteredItems.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "28px",
              alignItems: "stretch",
            }}
          >
            {filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "70px 20px",
              background: "#FFFDF8",
              border: "1px solid #E0D0AB",
              borderRadius: "10px",
            }}
          >
            <div
              style={{
                fontSize: "40px",
                color: "#C9A85D",
                marginBottom: "15px",
              }}
            >
              ✦
            </div>

            <h2
              style={{
                fontFamily: "Georgia, serif",
                color: "#4B3025",
                marginBottom: "10px",
              }}
            >
              No Dish Found
            </h2>

            <p
              style={{
                color: "#806957",
              }}
            >
              Try another search or select a
              different category.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Menu;