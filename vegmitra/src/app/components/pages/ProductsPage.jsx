import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Eye,
  Edit,
  Trash2,
  Search,
  Plus,
  Image as ImageIcon,
} from "lucide-react";
import { useToast } from "../ui/use-toast";
import { ChevronLeft, ChevronRight } from "lucide-react";


export function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [deleteId, setDeleteId] = useState(null);
  const PAGE_SIZE = 10;
const { toast } = useToast();
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    description: "",
    isAvailable: true,
    images: [],
  });

  const [categories, setCategories] = useState([]);
  const [skuList, setSkuList] = useState([]);
  const [viewLoading, setViewLoading] = useState(false);
  
  const [showSkuDialog, setShowSkuDialog] = useState(false);
  const [editingSku, setEditingSku] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [skuForm, setSkuForm] = useState({
    sellingUnitName: "",
    conversionFactor: "",
    price: "",
    listPrice: "",
  });
  


  const handleUpdateSku = async () => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("updateProductUnit.SKUID", editingSku.skuid);
      formData.append("updateProductUnit.ProductID", editingSku.productID);
      formData.append(
        "updateProductUnit.SellingUnitName",
        skuForm.sellingUnitName,
      );
      formData.append(
        "updateProductUnit.ConversionFactor",
        skuForm.conversionFactor,
      );
      formData.append("updateProductUnit.Price", skuForm.price);
      formData.append("updateProductUnit.ListPrice", skuForm.listPrice);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Product/UpdateProductUnit",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        toast.success("SKU updated successfully");
        handleViewProduct(selectedProduct); // refresh
        setShowSkuDialog(false);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating SKU");
    }
  };

  const handleAddSku = async () => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("productUnitModel.ProductID", selectedProduct.id);
      formData.append(
        "productUnitModel.SellingUnitName",
        skuForm.sellingUnitName,
      );
      formData.append(
        "productUnitModel.ConversionFactor",
        skuForm.conversionFactor,
      );
      formData.append("productUnitModel.Price", skuForm.price);
      formData.append("productUnitModel.ListPrice", skuForm.listPrice);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Product/AddProductUnit",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await res.json();
      console.log(data)
      if (data.code === 1) {
        toast.success("SKU added successfully");
        handleViewProduct(selectedProduct); // refresh
        setShowSkuDialog(false);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error adding SKU");
    }
  };


  // ✅ FETCH PRODUCTS
const fetchProducts = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `https://great-haslett.180-179-212-43.plesk.page/Product/GetProduct?SearchText=${debouncedSearch}&PageNo=${page}&PageSize=${PAGE_SIZE}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      const apiProducts = data.data.productModel || [];

      const formatted = apiProducts.map((item) => ({
        id: item.productID,
        name: item.productName,
        category: String(item.categoryID),
        description: item.productDesc,
        available: item.isAvailable ? "Yes" : "No",
        images: item.imageList || [],
      }));

      setProducts(formatted);

      const totalCount = data.data.totalCount || 0;
      setTotalPages(Math.ceil(totalCount / PAGE_SIZE));
    }
  } catch (err) {
    console.error(err);
  }
  setLoading(false);
};

useEffect(() => {
  fetchProducts();
}, [page, debouncedSearch]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // reset page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);



  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Category/GetCategory?PageNo=1&PageSize=50",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        setCategories(data.data.categories || []);
      } else {
        toast.error("Failed to load categories");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ✅ ADD PRODUCT
const handleAddProduct = async () => {
  // ✅ VALIDATION
  if (!newProduct.name || !newProduct.category || !newProduct.description) {
    toast.error("Please fill all required fields");
    return;
  }

  try {
    setAdding(true);

    const token = localStorage.getItem("token");
    const formData = new FormData();

    formData.append("productModel.ProductName", newProduct.name);
    formData.append("productModel.CategoryID", Number(newProduct.category));
    formData.append("productModel.IsAvailable", newProduct.isAvailable);
    formData.append("productModel.ProductDesc", newProduct.description);

    if (newProduct.images[0]) formData.append("IFile", newProduct.images[0]);
    if (newProduct.images[1]) formData.append("IFile2", newProduct.images[1]);
    if (newProduct.images[2]) formData.append("IFile3", newProduct.images[2]);

    const res = await fetch(
      "https://great-haslett.180-179-212-43.plesk.page/Product/AddProduct",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      // ✅ SUCCESS TOAST (THIS WAS MISSING)
      toast.success(data.message || "Product added successfully");

      fetchProducts();
      setShowAddDialog(false);

      // ✅ RESET FORM (IMPORTANT UX FIX)
      setNewProduct({
        name: "",
        category: "",
        description: "",
        isAvailable: true,
        images: [],
      });
    } else {
      toast.error(data.message || "Failed to add product");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  } finally {
    setAdding(false);
  }
};

  const handleImageChange = (e, index) => {
    const files = [...newProduct.images];
    files[index] = e.target.files[0];
    setNewProduct({ ...newProduct, images: files });
  };

  // Delete Product
const handleDeleteProduct = async (id) => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `https://great-haslett.180-179-212-43.plesk.page/Product/DeleteProduct?ProductId=${id}`,
      {
        method: "GET", // ✅ FIXED
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      toast.success(data.message || "Product deleted successfully");

      // ✅ FIX: refresh properly
      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1); // go back if last item deleted
      } else {
        fetchProducts();
      }
    } else {
      toast.error(data.message || "Failed to delete product");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};
  

  // Update Product
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editProduct, setEditProduct] = useState({
    id: "",
    name: "",
    category: "",
    description: "",
    isAvailable: true,
    images: [],
  });

  const handleEditProduct = (product) => {
    setEditProduct({
      id: product.id,
      name: product.name,
      category: product.category,
      description: product.description,
      isAvailable: product.available === "Yes",
      images: [],
    });
    setShowEditDialog(true);
  };
  
  const handleEditImageChange = (e, index) => {
    const files = [...editProduct.images];
    files[index] = e.target.files[0];
    setEditProduct({ ...editProduct, images: files });
  };

  const handleUpdateProduct = async () => {
    if (
      !editProduct.name ||
      !editProduct.category ||
      !editProduct.description
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setAdding(true);

      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("updateProductModel.ProductID", editProduct.id);
      formData.append("updateProductModel.ProductName", editProduct.name);
      formData.append(
        "updateProductModel.CategoryID",
        Number(editProduct.category),
      );
      formData.append(
        "updateProductModel.IsAvailable",
        editProduct.isAvailable,
      );
      formData.append(
        "updateProductModel.ProductDesc",
        editProduct.description,
      );

      // Images (optional update)
      editProduct.images.forEach((img, index) => {
        if (img) {
          formData.append(`IFile${index === 0 ? "" : index + 1}`, img);
        }
      });

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Product/UpdateProduct",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        toast.success(data.message || "Product updated successfully");

        fetchProducts();
        setShowEditDialog(false);
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setAdding(false);
    }
  };


  

const handleViewProduct = async (product) => {
  try {
    setViewLoading(true);

    const token = localStorage.getItem("token");

    const res = await fetch(
      `https://great-haslett.180-179-212-43.plesk.page/Product/GetProductById?ProductId=${product.id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
 
   
    const data = await res.json();

    if (data.code === 1) {
      setSkuList(data.data || []);

      setSelectedProduct(product);
      setShowDetailsDialog(true);
    } else {
      toast.error("Failed to load product details");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  } finally {
    setViewLoading(false);
  }
};



  return (
    <div className="space-y-4">
      {/* HEADER */}
      <Card className="p-4 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between shadow-sm border rounded-xl dark:bg-gray-800 dark:border-gray-700">
        {/* LEFT SIDE */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">
            Product Management
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Manage product catalog, categories and availability
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* SEARCH */}
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <Input
              className="pl-9 w-full sm:w-64"
              placeholder="Search product by name or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* ADD BUTTON */}
          <Button
            className="w-full sm:w-auto bg-blue-600 text-white hover:bg-gray-900 dark:bg-white dark:text-black"
            onClick={() => {
              setSelectedProduct(null);
              setNewProduct({
                name: "",
                category: "",
                description: "",
                isAvailable: true,
                images: [],
              });
              setShowAddDialog(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>
      </Card>

      <Card className="p-0 rounded-xl border bg-white dark:bg-gray-800 shadow-sm">
        {/* ✅ DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-left text-xs text-gray-500 dark:text-gray-300 uppercase">
                <th className="px-6 py-3">Product ID</th>
                <th className="px-6 py-3">Product Name</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Available</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-6">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-gray-500">
                    No products found{" "}
                    {debouncedSearch && `for "${debouncedSearch}"`}
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t hover:bg-gray-50 dark:hover:bg-gray-700/40 transition"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {product.id}
                    </td>

                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {product.name}
                    </td>

                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      {product.category}
                    </td>

                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      {product.description}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-medium ${
                          product.available === "Yes"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {product.available}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleViewProduct(product)}
                          className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                        >
                          <Eye className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        
                        </button>

                        <button
                          onClick={() => handleEditProduct(product)}
                          className="p-2 rounded-md hover:bg-blue-100"
                        >
                          <Edit className="w-4 h-4 text-blue-600" />
                        </button>

                        <button
                          onClick={() => {
                            setDeleteId(product.id);
                            setShowDeleteDialog(true);
                          }}
                          className="p-2 rounded-md hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ✅ MOBILE CARD VIEW */}
        <div className="md:hidden p-4 space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="border rounded-lg p-4 shadow-sm dark:border-gray-700"
            >
              <div className="flex justify-between items-start">
                {/* INFO */}
                <div className="space-y-1">
                  <p className="font-semibold text-gray-800 dark:text-white">
                    {product.name}
                  </p>

                  <p className="text-xs text-gray-500">ID: {product.id}</p>

                  <p className="text-xs text-gray-500">
                    Category: {product.category}
                  </p>

                  <p className="text-xs text-gray-500 line-clamp-2">
                    {product.description}
                  </p>

                  <span
                    className={`inline-block mt-1 px-2 py-1 text-xs rounded-full font-medium ${
                      product.available === "Yes"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {product.available}
                  </span>
                </div>

                {/* ACTIONS */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleViewProduct(product)}
                    className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                  >
                    <Eye className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  </button>

                  <button
                    onClick={() => handleEditProduct(product)}
                    className="p-2 rounded-md hover:bg-blue-100"
                  >
                    <Edit className="w-4 h-4 text-blue-600" />
                  </button>

                  <button
                    onClick={() => {
                      setDeleteId(product.id);
                      setShowDeleteDialog(true);
                    }}
                    className="p-2 rounded-md hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/*  ✅ PAGINATION */}
        <div className="flex items-center justify-center gap-2 my-3 flex-wrap">
          {/* ⬅ PREVIOUS */}
          <Button
            variant="outline"
            size="icon"
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {/* 🔢 PAGE NUMBERS */}
          <div className="flex flex-wrap justify-center gap-2">
            {[...Array(totalPages)].map((_, i) => {
              const pageNumber = i + 1;

              return (
                <Button
                  key={pageNumber}
                  variant={page === pageNumber ? "default" : "outline"}
                  className={`w-9 h-9 ${
                    page === pageNumber
                      ? "bg-blue-600 text-white"
                      : "text-gray-600"
                  }`}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </Button>
              );
            })}
          </div>

          {/* ➡ NEXT */}
          <Button
            variant="outline"
            size="icon"
            disabled={page === totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* ADD DIALOG */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md w-full max-h-[90vh] rounded-xl p-0 flex flex-col">
          {/* HEADER */}
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold">
              Add Product
            </DialogTitle>
          </DialogHeader>

          {/* BODY */}
          <div className="px-6 py-5 space-y-5 overflow-y-auto">
            {/* PRODUCT NAME */}
            <div className="space-y-2.5">
              <Label>
                Product Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="Enter product name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
              />
            </div>

            {/* CATEGORY */}
            <div className="space-y-2.5">
              <Label>
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={newProduct.category}
                onValueChange={(value) =>
                  setNewProduct({ ...newProduct, category: value })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.categeryName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-2.5">
              <Label>
                Product Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="Enter product description"
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />
            </div>

            {/* AVAILABLE */}
            <div className="flex items-center gap-2">
              <Checkbox
                checked={newProduct.isAvailable}
                onCheckedChange={(val) =>
                  setNewProduct({ ...newProduct, isAvailable: val === true })
                }
              />
              <Label className="text-sm">Is Available</Label>
            </div>

            {/* IMAGES */}
            <div className="space-y-2.5">
              <Label>
                Product Images <span className="text-red-500">*</span>
              </Label>

              <div className="flex gap-4">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex flex-col items-center gap-2">
                    {/* Upload Box */}
                    <label className="flex flex-col items-center justify-center w-20 h-20 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:shadow-md transition text-xs text-gray-500">
                      <ImageIcon className="w-5 h-5 mb-1" />
                      Upload
                      <input
                        type="file"
                        hidden
                        onChange={(e) => handleImageChange(e, index)}
                      />
                    </label>

                    {/* PREVIEW */}
                    {newProduct.images[index] && (
                      <img
                        src={URL.createObjectURL(newProduct.images[index])}
                        alt="preview"
                        className="w-20 h-20 object-cover rounded-md border shadow-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>

            <Button
              className="bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={handleAddProduct}
              disabled={adding}
            >
              {adding ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md w-full max-h-[90vh] rounded-xl p-0 flex flex-col">
          {/* HEADER */}
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold">
              Edit Product
            </DialogTitle>
          </DialogHeader>

          {/* BODY */}
          <div className="px-6 py-5 space-y-5 overflow-y-auto">
            {/* PRODUCT NAME */}
            <div className="space-y-2.5">
              <Label>
                Product Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="Enter product name"
                value={editProduct.name}
                onChange={(e) =>
                  setEditProduct({ ...editProduct, name: e.target.value })
                }
              />
            </div>

            {/* CATEGORY */}
            <div className="space-y-2.5">
              <Label>
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={editProduct.category}
                onValueChange={(value) =>
                  setEditProduct({ ...editProduct, category: value })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.categeryName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-2.5">
              <Label>
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="Enter product description"
                value={editProduct.description}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    description: e.target.value,
                  })
                }
              />
            </div>

            {/* AVAILABLE */}
            <div className="flex items-center gap-2">
              <Checkbox
                checked={editProduct.isAvailable}
                onCheckedChange={(val) =>
                  setEditProduct({
                    ...editProduct,
                    isAvailable: val === true,
                  })
                }
              />
              <Label className="text-sm">Is Available</Label>
            </div>

            {/* IMAGES */}
            <div className="space-y-2.5">
              <Label>Update Images</Label>

              <div className="flex gap-4">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex flex-col items-center gap-2">
                    {/* Upload Box */}
                    <label className="flex flex-col items-center justify-center w-20 h-20 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:shadow-md transition text-xs text-gray-500">
                      <ImageIcon className="w-5 h-5 mb-1" />
                      Upload
                      <input
                        type="file"
                        hidden
                        onChange={(e) => handleEditImageChange(e, index)}
                      />
                    </label>

                    {/* PREVIEW */}
                    {editProduct.images[index] && (
                      <img
                        src={URL.createObjectURL(editProduct.images[index])}
                        alt="preview"
                        className="w-20 h-20 object-cover rounded-md border shadow-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>

            <Button
              className="bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={handleUpdateProduct}
              disabled={adding}
            >
              {adding ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>

          <p className="text-gray-500">
            Are you sure you want to delete this product?
          </p>

          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>

            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                handleDeleteProduct(deleteId); // ✅ CORRECT ID
                setShowDeleteDialog(false);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showDetailsDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          {/* MODAL */}
          <div className="bg-white dark:bg-gray-800 w-full max-w-7xl rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
            {/* HEADER */}
            <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 md:px-6 py-4 border-b">
              <h2 className="text-base md:text-lg font-semibold">
                Product Details ({skuList.length} variants)
              </h2>

              <Button
                onClick={() => {
                  setEditingSku(null);
                  setSkuForm({
                    sellingUnitName: "",
                    conversionFactor: "",
                    price: "",
                    listPrice: "",
                  });
                  setShowSkuDialog(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto"
              >
                + Add SKU
              </Button>
            </div>

            {/* BODY */}
            <div className="flex-1 overflow-auto px-4 md:px-6 py-4">
              {/* DESKTOP TABLE */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  {/* TABLE HEADER */}
                  <thead className="text-xs uppercase text-gray-500 dark:text-gray-300 border-b">
                    <tr>
                      <th className="py-3 text-left">Product</th>
                      <th className="py-3 text-left">SKU</th>
                      <th className="py-3 text-left">Category</th>
                      <th className="py-3 text-left">Unit</th>
                      <th className="py-3 text-left">Factor</th>
                      <th className="py-3 text-left">Price</th>
                      <th className="py-3 text-left">List</th>
                      <th className="py-3 text-left">Status</th>
                      <th className="py-3 text-center">Actions</th>
                    </tr>
                  </thead>

                  {/* TABLE BODY */}
                  <tbody>
                    {skuList.map((item) => (
                      
                      <tr
                        key={item.skuid}
                        className="border-b hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                      >
                        <td className="py-3">
                          <div className="font-medium text-gray-800 dark:text-white">
                            {item.productName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.productDesc}
                          </div>
                        </td>

                        <td className="py-3">{item.skuid}</td>
                        <td className="py-3">{item.categoryID}</td>
                        <td className="py-3">{item.sellingUnitName}</td>
                        <td className="py-3">{item.conversionFactor}</td>

                        <td className="py-3 font-semibold">₹{item.price}</td>
                        <td className="py-3 text-gray-500">
                          ₹{item.listPrice}
                        </td>

                        {/* STATUS */}
                        <td className="py-3">
                          <span
                            className={`px-2 py-1 text-xs rounded-full font-medium ${
                              item.isAvailable
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {item.isAvailable ? "Available" : "Not Available"}
                          </span>
                        </td>

                        {/* ACTIONS */}
                        <td className="py-3">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => {
                                setEditingSku(item);
                                setSkuForm({
                                  sellingUnitName: item.sellingUnitName,
                                  conversionFactor: item.conversionFactor,
                                  price: item.price,
                                  listPrice: item.listPrice,
                                });
                                setShowSkuDialog(true);
                              }}
                              className="p-2 rounded-md border hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button className="p-2 rounded-md border hover:bg-red-50 dark:hover:bg-red-900/20">
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE VIEW (CARD) */}
              <div className="md:hidden space-y-3">
                {skuList.map((item) => (
                  <div
                    key={item.skuid}
                    className="border rounded-xl p-4 shadow-sm bg-gray-50 dark:bg-gray-700"
                  >
                    <div className="font-medium text-gray-800 dark:text-white">
                      {item.productName}
                    </div>

                    <div className="text-xs text-gray-500 mb-2">
                      {item.productDesc}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <p>
                        <strong>SKU:</strong> {item.skuid}
                      </p>
                      <p>
                        <strong>Unit:</strong> {item.sellingUnitName}
                      </p>
                      <p>
                        <strong>Price:</strong> ₹{item.price}
                      </p>
                      <p>
                        <strong>List:</strong> ₹{item.listPrice}
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          item.isAvailable
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Not Available"}
                      </span>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingSku(item);
                            setSkuForm({
                              sellingUnitName: item.sellingUnitName,
                              conversionFactor: item.conversionFactor,
                              price: item.price,
                              listPrice: item.listPrice,
                            });
                            setShowSkuDialog(true);
                          }}
                          className="p-2 border rounded-md"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button className="p-2 border rounded-md">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FOOTER */}
            <div className="px-4 md:px-6 py-4 border-t flex justify-end">
              <Button onClick={() => setShowDetailsDialog(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {showSkuDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-xl">
            {/* HEADER */}
            <div className="flex justify-between items-center px-5 py-4 border-b">
              <h2 className="text-lg font-semibold">
                {editingSku ? "Edit SKU" : "Add SKU"}
              </h2>

              <button
                onClick={() => setShowSkuDialog(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* FORM */}
            <div className="p-5 space-y-4">
              {/* Selling Unit */}
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Selling Unit Name <span className="text-red-500">*</span>
                </label>
                <Input
                  className="mt-2"
                  placeholder="e.g. 1kg"
                  value={skuForm.sellingUnitName}
                  onChange={(e) =>
                    setSkuForm({ ...skuForm, sellingUnitName: e.target.value })
                  }
                />
              </div>

              {/* Conversion Factor */}
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Conversion Factor <span className="text-red-500">*</span>
                </label>
                <Input
                  className="mt-2"
                  type="number"
                  value={skuForm.conversionFactor}
                  onChange={(e) =>
                    setSkuForm({ ...skuForm, conversionFactor: e.target.value })
                  }
                />
              </div>

              {/* Price */}
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Price (₹) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  className="mt-2"
                  value={skuForm.price}
                  onChange={(e) =>
                    setSkuForm({ ...skuForm, price: e.target.value })
                  }
                />
              </div>

              {/* List Price */}
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  List Price (₹) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  className="mt-2"
                  value={skuForm.listPrice}
                  onChange={(e) =>
                    setSkuForm({ ...skuForm, listPrice: e.target.value })
                  }
                />
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 px-5 py-4 border-t">
              <Button variant="outline" onClick={() => setShowSkuDialog(false)}>
                Cancel
              </Button>

              <Button
                onClick={editingSku ? handleUpdateSku : handleAddSku}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {editingSku ? "Update SKU" : "Add SKU"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
