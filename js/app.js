import {
  getProducts,
  createProductRequest,
  updateProductRequest,
  deleteProductRequest,
} from "./api.js";

import {
  filterAndSortProducts,
  getSummary,
  addProduct,
  updateProduct,
  removeProduct,
} from "./utils.js";

// Central State
let state = {
  products: [],
  filters: {
    search: "",
    category: "all",
    sortBy: "default",
  },
  editingId: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

// DOM Elements
const productsContainer = document.getElementById("productsContainer");
const summaryContainer = document.getElementById("summary");

const productForm = document.getElementById("productForm");
const titleInput = document.getElementById("title");
const priceInput = document.getElementById("price");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");
const categoryInput = document.getElementById("category");
const formError = document.getElementById("formError");
const submitBtn = document.getElementById("submitBtn");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const resetFilters = document.getElementById("resetFilters");

const showFormBtn = document.getElementById("showFormBtn");

showFormBtn.addEventListener("click", () => {
  productForm.hidden = false;
  showFormBtn.hidden = true;
  titleInput.focus();
});

// Image Preview
let selectedImageUrl = null;

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (selectedImageUrl) {
    URL.revokeObjectURL(selectedImageUrl);
    selectedImageUrl = null;
  }

  imagePreview.hidden = true;
  formError.textContent = "";

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    formError.textContent = "Please select a valid image.";
    imageInput.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    formError.textContent = "Image size must be less than 5MB.";
    imageInput.value = "";
    return;
  }

  selectedImageUrl = URL.createObjectURL(file);

  imagePreview.src = selectedImageUrl;
  imagePreview.hidden = false;
});

// Clear Image Preview
const clearImagePreview = () => {
  if (selectedImageUrl) {
    URL.revokeObjectURL(selectedImageUrl);
    selectedImageUrl = null;
  }

  imagePreview.removeAttribute("src");
  imagePreview.hidden = true;
  imageInput.value = "";
};

// Reset Form
const resetProductForm = () => {
  productForm.hidden = true;
  showFormBtn.hidden = false;

  productForm.reset();

  clearImagePreview();

  state.editingId = null;

  submitBtn.textContent = "Add Product";
  formError.textContent = "";
};

// Display Products
const displayProducts = (products) => {
  productsContainer.textContent = "";

  products.forEach((product) => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-card");

    // Product Image
    const image = document.createElement("img");

    image.src = product.image ?? "";
    image.alt = product.title ?? "Product image";
    image.classList.add("product-image");

    // Product Category
    const category = document.createElement("p");

    category.classList.add("category");
    category.textContent = product.category ?? "Uncategorized";

    // Product Title
    const title = document.createElement("h3");

    title.textContent = product.title ?? "Untitled Product";

    // Product Rating
    const rating = document.createElement("p");

    rating.classList.add("rating");

    const rate = product.rating?.rate ?? "Unrated";
    const count = product.rating?.count ?? 0;

    rating.textContent = `⭐ ${rate} (${count} reviews)`;

    // Product Price
    const price = document.createElement("p");

    price.classList.add("price");
    price.textContent = `$${product.price ?? 0}`;

    // Edit Button
    const editBtn = document.createElement("button");

    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = product.id;

    // Delete Button
    const deleteBtn = document.createElement("button");

    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = product.id;

    // Append Elements
    productCard.append(
      image,
      category,
      title,
      rating,
      price,
      editBtn,
      deleteBtn,
    );

    productsContainer.appendChild(productCard);
  });
};

// Render Products
const renderProducts = () => {
  productsContainer.textContent = "";
  summaryContainer.textContent = "";

  if (state.isLoading) {
    productsContainer.textContent = "Loading products...";
    return;
  }

  if (state.error) {
    const errorMessage = document.createElement("p");

    errorMessage.textContent = state.error;

    const retryButton = document.createElement("button");

    retryButton.type = "button";
    retryButton.textContent = "Retry";
    retryButton.addEventListener("click", loadProducts);

    productsContainer.append(errorMessage, retryButton);

    return;
  }

  const filteredProducts = filterAndSortProducts(state.products, state.filters);

  const summary = getSummary(filteredProducts);

  summaryContainer.textContent =
    `Count: ${summary.count} | ` +
    `Total: $${summary.total.toFixed(2)} | ` +
    `Average: $${summary.average.toFixed(2)}`;

  if (filteredProducts.length === 0) {
    productsContainer.textContent = "No products found.";
    return;
  }

  displayProducts(filteredProducts);
};

// Load Products
const loadProducts = async () => {
  state.isLoading = true;
  state.error = null;

  renderProducts();

  try {
    const products = await getProducts();

    state.products = products;
  } catch (error) {
    state.error = error.message;
  } finally {
    state.isLoading = false;

    renderProducts();
  }
};

// Add Product
const handleAddProduct = async (productData) => {
  try {
    state.isSubmitting = true;
    submitBtn.disabled = true;

    const newProduct = await createProductRequest(productData);

    state.products = addProduct(state.products, {
      ...productData,
      id: newProduct.id,
    });

    resetProductForm();

    renderProducts();
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    state.isSubmitting = false;
    submitBtn.disabled = false;
  }
};

// Update Product
const handleUpdateProduct = async (id, productData) => {
  try {
    state.isSubmitting = true;
    submitBtn.disabled = true;

    const updatedProduct = await updateProductRequest(id, productData);

    state.products = updateProduct(state.products, id, {
      ...updatedProduct,
      ...productData,
      id,
    });

    resetProductForm();

    renderProducts();
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    state.isSubmitting = false;
    submitBtn.disabled = false;
  }
};

// Delete Product
const deleteProduct = async (id) => {
  if (state.isSubmitting) return;

  const confirmed = confirm("Are you sure you want to delete this product?");

  if (!confirmed) return;

  try {
    state.isSubmitting = true;
    formError.textContent = "";

    await deleteProductRequest(id);

    state.products = removeProduct(state.products, id);

    if (state.editingId === id) {
      resetProductForm();
    }

    renderProducts();
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    state.isSubmitting = false;
  }
};

// Event Delegation
productsContainer.addEventListener("click", (event) => {
  if (state.isSubmitting) return;

  const button = event.target.closest("button");

  if (!button || !productsContainer.contains(button)) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  const product = state.products.find((product) => product.id === id);

  if (!product) return;

  if (action === "edit") {
    state.editingId = product.id;

    titleInput.value = product.title ?? "";
    priceInput.value = product.price ?? "";
    categoryInput.value = product.category ?? "";

    clearImagePreview();

    submitBtn.textContent = "Update Product";
    formError.textContent = "";

    productForm.scrollIntoView({
      behavior: "smooth",
    });
  }

  if (action === "delete") {
    deleteProduct(id);
  }
});

// Form Submit
productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (state.isSubmitting) return;

  const file = imageInput.files[0];

  const existingProduct = state.products.find(
    (product) => product.id === state.editingId,
  );

  const productData = {
    title: titleInput.value.trim(),
    price: Number(priceInput.value),
    category: categoryInput.value,
    image: file ? URL.createObjectURL(file) : existingProduct?.image || "",
  };

  // Validation
  if (
    !productData.title ||
    !productData.category ||
    !Number.isFinite(productData.price) ||
    productData.price <= 0
  ) {
    formError.textContent = "Please enter valid product information";

    return;
  }

  // Add Validation
  if (state.editingId === null && !file) {
    formError.textContent = "Please select a product image.";
    return;
  }

  // Update or Add
  if (state.editingId !== null) {
    handleUpdateProduct(state.editingId, productData);
  } else {
    handleAddProduct(productData);
  }
});

// Search
searchInput.addEventListener("input", (event) => {
  state.filters.search = event.target.value;

  renderProducts();
});

// Category Filter
categoryFilter.addEventListener("change", (event) => {
  state.filters.category = event.target.value;

  renderProducts();
});

// Sort
sortFilter.addEventListener("change", (event) => {
  state.filters.sortBy = event.target.value;

  renderProducts();
});

// Reset Filters
resetFilters.addEventListener("click", () => {
  state.filters.search = "";
  state.filters.category = "all";
  state.filters.sortBy = "default";

  searchInput.value = "";
  categoryFilter.value = "all";
  sortFilter.value = "default";

  renderProducts();
});

// Start App
loadProducts();
