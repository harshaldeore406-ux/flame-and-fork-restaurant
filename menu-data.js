/* =========================================================
   MENU AND OFFERS
   Edit names, descriptions, prices or photos here. To use your
   own photo, put it in the assets folder and set, for example:
   image: "assets/my-burger.jpg"
   ========================================================= */
(function () {
  function photo(id) {
    return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=640&h=480&q=70";
  }

  window.CATEGORIES = ["All", "Burgers", "Pizzas", "Pasta", "Starters", "Desserts", "Beverages"];

  window.MENU = [
    { id: "ember-classic", category: "Burgers", veg: false, price: 429, name: "The Ember Classic", desc: "Flame-grilled patty, aged cheddar, tomato, lettuce and smoked house sauce.", image: photo("photo-1568901346375-23c9450c58cd") },
    { id: "double-inferno", category: "Burgers", veg: false, price: 549, name: "Double Inferno", desc: "Two seared patties, double cheese, pickles and bird's eye chilli mayo.", image: photo("photo-1572802419224-296b0aeee0d9") },
    { id: "margherita", category: "Pizzas", veg: true, price: 449, name: "Wood-Fired Margherita", desc: "San Marzano tomato, fresh mozzarella, basil and cold-pressed olive oil.", image: photo("photo-1574071318508-1cdbab80d002") },
    { id: "rosemary-tomato", category: "Pizzas", veg: true, price: 529, name: "Cherry Tomato & Rosemary", desc: "Blistered cherry tomatoes, three cheeses and garden rosemary.", image: photo("photo-1513104890138-7c749659a591") },
    { id: "house-pasta", category: "Pasta", veg: true, price: 469, name: "House Parmesan Pasta", desc: "Bronze-cut pasta tossed in butter, black pepper and aged parmesan.", image: photo("photo-1551892374-ecf8754cf8b0") },
    { id: "herb-pasta", category: "Pasta", veg: true, price: 489, name: "Garden Herb Pasta", desc: "Fresh herbs, roasted garlic, lemon zest and extra virgin olive oil.", image: photo("photo-1627042633145-b780d842ba45") },
    { id: "crispy-chicken", category: "Starters", veg: false, price: 349, name: "Buttermilk Fried Chicken", desc: "Brined overnight, double fried and finished with smoked salt.", image: photo("photo-1608039755401-742074f0548d") },
    { id: "fire-wings", category: "Starters", veg: false, price: 379, name: "Fire Wings", desc: "Charred wings in a hot butter glaze with spring onion and ranch.", image: photo("photo-1567620832903-9fc6debc209f") },
    { id: "cherry-gateau", category: "Desserts", veg: false, price: 329, name: "Cherry Chocolate Gâteau", desc: "Three layers of dark sponge, whipped cream and macerated cherries.", image: photo("photo-1606890737304-57a1ca8a5b62") },
    { id: "ganache", category: "Desserts", veg: false, price: 359, name: "Midnight Ganache", desc: "Chocolate mousse cake under a slow drip of 70% cocoa ganache.", image: photo("photo-1602351447937-745cb720612f") },
    { id: "rose-lemonade", category: "Beverages", veg: true, price: 219, name: "Rose Lemonade", desc: "Fresh lemon, house rose syrup and soda over ice.", image: photo("photo-1595977514600-72cbc8376c38") },
    { id: "hibiscus-cooler", category: "Beverages", veg: true, price: 239, name: "Hibiscus Cooler", desc: "Cold-brewed hibiscus, citrus and a little jaggery. Zero proof.", image: photo("photo-1595981267035-7b04ca84a82d") }
  ];

  window.OFFERS = [
    { id: "chef-special", tag: "Chef's pick, demo offer", price: 649, was: 799, name: "Chef's Special Burger", desc: "Charcoal-smoked double patty, caramelised onion, cheddar and truffle mayo.", image: photo("photo-1607013251379-e6eecfffe234") },
    { id: "weekend-combo", tag: "Sat and Sun, demo offer", price: 749, was: 949, name: "Weekend Combo", desc: "Any burger, loaded fries and two house coolers.", image: photo("photo-1550547660-d9450f859349") },
    { id: "family-feast", tag: "Serves 4, demo offer", price: 1899, was: 2399, name: "Family Feast", desc: "Two wood-fired pizzas, a pasta, wings and four drinks.", image: photo("photo-1759283391598-83b0ceb0faef") },
    { id: "special-dessert", tag: "Limited, demo offer", price: 399, was: 499, name: "Special Dessert", desc: "White cake, warm chocolate sauce poured at the table, made for two.", image: photo("photo-1588195538326-c5b1e9f80a1b") }
  ];
})();
