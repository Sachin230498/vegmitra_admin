import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Edit, Trash2, Search, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter, // ✅ ADD THIS
} from "../ui/dialog";
import { useToast } from "../ui/use-toast";
 import { ChevronLeft, ChevronRight } from "lucide-react";


export function CategoriesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
const [editingCategory, setEditingCategory] = useState(null);
const [updating, setUpdating] = useState(false);

const [isDeleteOpen, setIsDeleteOpen] = useState(false);
const [deleteId, setDeleteId] = useState(null);
const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const { toast } = useToast();
const [creating, setCreating] = useState(false);




  // ✅ FETCH
const fetchCategories = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `https://great-haslett.180-179-212-43.plesk.page/Category/GetCategory?PageNo=${page}&PageSize=10`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await res.json();
    console.log("API DATA:", data.data); // 🔍 DEBUG

    if (data.code === 1) {
      setCategories(data.data.categories || []);

      // ✅ FIX HERE
      const totalCount = data.data.totalCount || 0;
      setTotalPages(Math.ceil(totalCount / 10));
    } else {
      toast.error("Failed to fetch categories");
    }
  } catch (err) {
    console.error(err);
    toast.error("Error fetching categories");
  }
  setLoading(false);
};


useEffect(() => {
  fetchCategories();
}, [page]);
  // ✅ FILE
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // ✅ CREATE
const handleCreate = async () => {
  if (!categoryName || !serialNumber || !selectedFile) {
    toast.error("All fields are required");
    return;
  }

  try {
    setCreating(true);

    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("CategeryName", categoryName);
    formData.append("SrNo", serialNumber);
    formData.append("File", selectedFile);

    const res = await fetch(
      "https://great-haslett.180-179-212-43.plesk.page/Category/AddCategory",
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
      toast.success(data.message || "Category added successfully");

      fetchCategories();

      setIsAddDialogOpen(false);
      setCategoryName("");
      setSerialNumber("");
      setSelectedFile(null);
    } else {
      toast.error(data.message || "Failed to add category");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  } finally {
    setCreating(false);
  }
};

  // ✅ FILTER
  const filteredCategories = categories.filter((cat) =>
    cat.categeryName?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // update
  const handleEditOpen = (cat) => {
    setEditingCategory(cat);
    setCategoryName(cat.categeryName);
    setSerialNumber(cat.srNo);
    setSelectedFile(null);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!categoryName || !serialNumber) {
      toast.error("All fields are required");
      return;
    }

    try {
      setUpdating(true);

      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append(
        "CategoryId",
        editingCategory.id || editingCategory.id,
      );
      formData.append("CategoryName", categoryName);
      formData.append("SrNo", serialNumber);
      formData.append("ImageName", editingCategory.imageName || "");

      // ✅ IMPORTANT FIX
      formData.append("File", selectedFile || "");

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Category/UpdateCategory",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await res.json();
      console.log("UPDATE RESPONSE:", data); // 🔍 debug

      if (data.code === 1) {
        toast.success(data.message || "Category updated");

        fetchCategories();
        setIsEditDialogOpen(false);
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setUpdating(false);
    }
  };

  // Delete
 const handleDelete = async () => {
   try {
     const token = localStorage.getItem("token");

     console.log("Deleting ID:", deleteId); // 🔍 debug

     const res = await fetch(
       `https://great-haslett.180-179-212-43.plesk.page/Category/DeleteAddress?categoryId=${deleteId}`,
       {
         method: "GET",
         headers: {
           Authorization: `Bearer ${token}`,
         },
       },
     );

     const data = await res.json();
     console.log("DELETE RESPONSE:", data); // 🔍 debug

     if (data.code === 1) {
       toast.success(data.message || "Category deleted");

       fetchCategories();
       setIsDeleteOpen(false);
     } else {
       toast.error(data.message || "Delete failed");
     }
   } catch (err) {
     console.error(err);
     toast.error("Server error");
   }
 };

 


  // ONLY showing updated JSX parts (logic stays same)

return (
  <div className="space-y-4">
    {/* HEADER */}
    <Card className="p-4 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between shadow-sm border rounded-xl dark:bg-gray-800 dark:border-gray-700">
      {/* LEFT SIDE */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">
          Category Management
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Organize products with categories
        </p>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        {/* SEARCH */}
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <Input
            className="pl-9 w-full sm:w-64"
            placeholder="Search By Category Name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* BUTTON */}
        <Button
          className="w-full sm:w-auto bg-blue-600 text-white hover:bg-gray-900 dark:bg-white dark:text-black"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>
    </Card>

    {/* TABLE */}
    <Card className="p-0 rounded-xl border bg-white dark:bg-gray-800 shadow-sm">
      {/* ✅ DESKTOP TABLE */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr className="text-left text-xs text-gray-500 dark:text-gray-300 uppercase">
              <th className="px-6 py-3">SR NO</th>
              <th className="px-6 py-3">Image</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : filteredCategories.length > 0 ? (
              filteredCategories.map((cat, index) => (
                <tr
                  key={index}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-700/40 transition"
                >
                  <td className="px-6 py-4 font-medium">
                    {cat.srNo || index + 1}
                  </td>

                  <td className="px-6 py-4">
                    <img
                      src={cat.imagePath}
                      className="w-12 h-12 rounded-md object-cover border"
                      alt="category"
                    />
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-800 dark:text-white">
                    {cat.categeryName}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEditOpen(cat)}
                        className="p-2 rounded-md hover:bg-blue-100"
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>

                      <button
                        onClick={() => {
                          setDeleteId(cat.id);
                          setIsDeleteOpen(true);
                        }}
                        className="p-2 rounded-md hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-6 text-gray-500">
                  No categories found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ MOBILE CARD VIEW */}
      <div className="md:hidden p-4 space-y-3">
        {loading ? (
          <p className="text-center text-sm">Loading...</p>
        ) : filteredCategories.length > 0 ? (
          filteredCategories.map((cat, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 shadow-sm dark:border-gray-700"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <img
                    src={cat.imagePath}
                    className="w-12 h-12 rounded-md object-cover border"
                    alt="category"
                  />

                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">
                      {cat.categeryName}
                    </p>
                    <p className="text-xs text-gray-500">
                      SR: {cat.srNo || index + 1}
                    </p>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditOpen(cat)}
                    className="p-2 rounded-md hover:bg-blue-100"
                  >
                    <Edit className="w-4 h-4 text-blue-600" />
                  </button>

                  <button
                    onClick={() => {
                      setDeleteId(cat.id);
                      setIsDeleteOpen(true);
                    }}
                    className="p-2 rounded-md hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No categories found</p>
        )}
      </div>
    </Card>

    {/* ✅ PAGINATION */}

    <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
      {/* LEFT - Previous */}
      <Button
        variant="outline"
        size="icon"
        disabled={page === 1}
        onClick={() => setPage((prev) => prev - 1)}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      {/* MIDDLE - Page Numbers */}
      <div className="flex gap-2 flex-wrap justify-center">
        {[...Array(totalPages)].map((_, i) => {
          const pageNumber = i + 1;

          return (
            <Button
              key={pageNumber}
              variant={page === pageNumber ? "default" : "outline"}
              className={`w-9 h-9 ${
                page === pageNumber ? "bg-blue-600 text-white" : "text-gray-600"
              }`}
              onClick={() => setPage(pageNumber)}
            >
              {pageNumber}
            </Button>
          );
        })}
      </div>

      {/* RIGHT - Next */}
      <Button
        variant="outline"
        size="icon"
        disabled={page === totalPages}
        onClick={() => setPage((prev) => prev + 1)}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>

    {/* ADD MODAL */}
    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
      <DialogContent className="sm:max-w-md rounded-xl p-0 overflow-hidden">
        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold">
            Add Category
          </DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="px-6 py-5 space-y-5">
          {/* CATEGORY NAME */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Category Name <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="mt-2 "
            />
          </div>

          {/* SERIAL NUMBER */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              SR No <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Enter serial number"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              className="mt-2 "
            />
          </div>

          {/* IMAGE UPLOAD */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Image <span className="text-red-500">*</span>
            </label>

            {/* Upload Box */}
            <div className="mt-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center shadow-sm hover:shadow-md transition">
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full text-sm text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
              />
              <p className="text-xs text-gray-500 mt-2">
                Upload category image
              </p>
            </div>

            {/* IMAGE PREVIEW */}
            {selectedFile && (
              <div className="flex items-center gap-3 mt-2">
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="preview"
                  className="w-16 h-16 rounded-md object-cover border shadow-sm"
                />
                <span className="text-xs text-gray-500">Preview</span>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
            Cancel
          </Button>

          <Button
            className="bg-indigo-600 text-white hover:bg-indigo-700"
            onClick={handleCreate}
            disabled={creating}
          >
            {creating ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* EDIT MODAL */}
    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
      <DialogContent className="sm:max-w-md rounded-xl p-0 overflow-hidden">
        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold">
            Edit Category
          </DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="px-6 py-5 space-y-5">
          {/* CATEGORY NAME */}
          <div className="space-y-2.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Category Name <span className="text-red-500">*</span>
            </label>
            <Input
              className="mt-2"
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
          </div>

          {/* SERIAL NUMBER */}
          <div className="space-y-2.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              SR No <span className="text-red-500">*</span>
            </label>
            <Input
              className="mt-2"
              placeholder="Enter serial number"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
            />
          </div>

          {/* IMAGE */}
          <div className="space-y-2.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Image <span className="text-red-500">*</span>
            </label>

            {/* Upload Box */}
            <div className="mt-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center shadow-sm hover:shadow-md transition">
              <input
                type="file"
                onChange={handleFileChange}
                className="mt-2 w-full text-sm text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
              />
              <p className="text-xs text-gray-500 mt-2">
                Upload category image
              </p>
            </div>

            {/* IMAGE PREVIEW */}
            {(selectedFile || editingCategory?.imagePath) && (
              <div className="flex items-center gap-3 mt-2">
                <img
                  src={
                    selectedFile
                      ? URL.createObjectURL(selectedFile)
                      : editingCategory?.imagePath
                  }
                  alt="preview"
                  className="w-16 h-16 rounded-md object-cover border shadow-sm"
                />
                <span className="text-xs text-gray-500">Preview</span>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
            Cancel
          </Button>

          <Button
            className="bg-indigo-600 text-white hover:bg-indigo-700"
            onClick={handleUpdate}
            disabled={updating}
          >
            {updating ? "Updating..." : "Update"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* DELETE MODAL */}
    <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Category</DialogTitle>
        </DialogHeader>

        <p className="text-gray-500">
          Are you sure you want to delete this category?
        </p>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
            Cancel
          </Button>

          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
            onClick={handleDelete}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
);
  
}
