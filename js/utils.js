// Filter, Search and Sort Products
export const filterAndSortProducts = (products, filters) => {
  const { search, category, sortBy } = filters;

  let filteredProducts = [...products];

  // Search by product title
  if (search) {
    filteredProducts = filteredProducts.filter((product) =>
      product.title.toLowerCase().includes(search.toLowerCase()),
    );
  }

  // Filter by category
  if (category !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) => product.category === category,
    );
  }

  // Sort by price
  if (sortBy === "asc") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "desc") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  return filteredProducts;
};

// Add Product
export const addProduct = (products, newProduct) => {
  return [newProduct, ...products];
};

// Update Product
export const updateProduct = (products, id, updatedData) => {
  return products.map((product) =>
    product.id === id ? { ...product, ...updatedData } : product,
  );
};

// Remove Product
export const removeProduct = (products, id) => {
  return products.filter((product) => product.id !== id);
};

// Get Products Summary
export const getSummary = (products) => {
  const total = products.reduce((sum, product) => {
    return sum + product.price;
  }, 0);

  const count = products.length;

  const average = count > 0 ? total / count : 0;

  return {
    count,
    total,
    average,
  };
};
