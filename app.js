const products = [
  { id: 1, name: "Chaptex Lip Balm", price: 4.5, category: "lip", image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc" },
  { id: 2, name: "Dot & Key Gloss Lip Balm", price: 6.99, category: "lip", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348" },
  { id: 3, name: "Vitamin C Moisturizer", price: 14, category: "skin", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19" },
  { id: 4, name: "Hydrating Face Cream", price: 12, category: "skin", image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd" },
  { id: 8, name: "Charcoal Face Wash", price: 9, category: "skin", image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908" },
  { id: 11, name: "Nike Shoe", price: 4, category: "lip", image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb" },
  { id: 12, name: "Face Serum Vitamin C", price: 20, category: "skin", image: "https://images.unsplash.com/photo-1625772452859-1c03d5bf1137" },
  { id: 13, name: "Coconut Moisturizer", price: 13, category: "skin", image: "https://images.unsplash.com/photo-1612817288484-6f916006741a" },
  { id: 15, name: "Herbal Face Cream", price: 11, category: "skin", image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273" }
];

let cartCount = 0;

// 🔷 DISPLAY PRODUCTS
function displayProducts(list) {
  const container = document.getElementById("product-list");
  container.innerHTML = "";

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <div class="card-body">
        <h3>${p.name}</h3>
        <div class="price">$${p.price}</div>
        <button class="cart-btn">Add to Cart</button>
      </div>
    `;

    // 🔥 CARD CLICK (Fetch from Neo4j)
    card.addEventListener("click", () => {
      console.log("Clicked:", "P" + p.id); // debug
      getProductDetails("P" + p.id);
    });

    // 🔥 BUTTON CLICK (separate from card click)
    card.querySelector(".cart-btn").addEventListener("click", (e) => {
      e.stopPropagation(); // VERY IMPORTANT
      addToCart();
    });

    container.appendChild(card);
  });
}

// 🔷 FETCH FROM NEO4J
async function getProductDetails(productId) {
  const session = driver.session();
  const detailsDiv = document.getElementById("product-details");

  detailsDiv.innerHTML = "<p>Loading...</p>";

  const query = `
    MATCH (p:Product {id: $id})
    OPTIONAL MATCH (p)-[:BELONGS_TO]->(c:Category)
    OPTIONAL MATCH (p)-[:MADE_BY]->(b:Brand)
    OPTIONAL MATCH (p)-[:HAS_FEATURE]->(f:Feature)
    OPTIONAL MATCH (p)-[:RELATED_TO]->(rp:Product)

    RETURN 
      p.name AS name,
      p.price AS price,
      p.rating AS rating,
      p.desc AS description,
      b.name AS brand,
      c.name AS category,
      collect(DISTINCT f.name) AS features,
      collect(DISTINCT rp.name) AS related
  `;

  try {
    const result = await session.run(query, { id: productId });

    console.log("DB Result:", result.records); // debug

    if (result.records.length === 0) {
      detailsDiv.innerHTML = "<p>No data found!</p>";
      return;
    }

    const data = result.records[0];

    detailsDiv.innerHTML = `
      <h2>${data.get('name')}</h2>
      <p><b>Price:</b> $${data.get('price')}</p>
      <p><b>Rating:</b> ${data.get('rating')}</p>
      <p>${data.get('description')}</p>
      <p><b>Brand:</b> ${data.get('brand') || "N/A"}</p>
      <p><b>Category:</b> ${data.get('category') || "N/A"}</p>
      <p><b>Features:</b> ${data.get('features').join(", ")}</p>
      <p><b>Related:</b> ${data.get('related').join(", ")}</p>
    `;

  } catch (err) {
    console.error("ERROR:", err);
    detailsDiv.innerHTML = "<p>Error fetching data</p>";
  } finally {
    await session.close();
  }
}

// 🔷 CART
function addToCart() {
  cartCount++;
  document.querySelector("nav a:nth-child(2)").innerText = `Cart (${cartCount})`;
}

// 🔷 FILTERS
document.getElementById("categoryFilter").addEventListener("change", applyFilters);
document.getElementById("sortFilter").addEventListener("change", applyFilters);

function applyFilters() {
  let filtered = [...products];

  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  if (category !== "all") {
    filtered = filtered.filter(p => p.category === category);
  }

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

// 🔷 INITIAL LOAD
window.onload = () => {
  displayProducts(products);
};