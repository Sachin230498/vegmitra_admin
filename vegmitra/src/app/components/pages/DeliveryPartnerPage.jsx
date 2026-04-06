import { useEffect, useState } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Edit, Trash2, Loader2, Plus, Search } from "lucide-react";
import { useToast } from "../ui/use-toast";

const API_BASE = "https://great-haslett.180-179-212-43.plesk.page";

export function DeliveryPartnerPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobileNumber: "",
    address: "",
    aadharNo: "",
    dateOfBirth: "",
    dateOfJoining: "",
  });

  const [files, setFiles] = useState({
    document: null,
    license: null,
  });

  const { toast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [updating, setUpdating] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

 const handleAddDeliveryBoy = async () => {
   try {
     const TOKEN = localStorage.getItem("token");

     const formData = new FormData();

     // ✅ Convert date to ISO format
     const formatDate = (date) =>
       date ? new Date(date).toISOString() : new Date().toISOString();

     formData.append("FullName", form.fullName);
     formData.append("Email", form.email);
     formData.append("MobileNumber", form.mobileNumber);
     formData.append("Address", form.address);
     formData.append("AadharNo", form.aadharNo);
     formData.append("DateOfBirth", formatDate(form.dateOfBirth));
     formData.append("DateOfJoining", formatDate(form.dateOfJoining));
     formData.append("UserId", 0);

     if (files.document) {
       formData.append("DocumentFile", files.document);
     }

     if (files.license) {
       formData.append("DrivinglicenceFile", files.license);
     }

     const res = await fetch(`${API_BASE}/DeliveryBoys/AddDeliveryBoys`, {
       method: "POST",
       headers: {
         Authorization: `bearer ${TOKEN}`, // 🔥 match curl
       },
       body: formData,
     });

     const result = await res.json();
     console.log("ADD API RESPONSE:", result);

     // ✅ safer check
     if (result.code === 1 || result?.data?.code === 1) {
    toast.success("Delivery Boy Added Successfully");

       setOpen(false);
       fetchPartners(currentPage);

       // reset form
       setForm({
         fullName: "",
         email: "",
         mobileNumber: "",
         address: "",
         aadharNo: "",
         dateOfBirth: "",
         dateOfJoining: "",
       });

       setFiles({
         document: null,
         license: null,
       });
     } else {
      toast.error(
        result.message || result?.data?.message || "Failed to add delivery boy",
      );
     }
   } catch (err) {
     console.error("ADD ERROR:", err);
  toast.error("Error adding delivery boy");
   }
 };

  const TOKEN = localStorage.getItem("token");

  // ✅ FETCH DELIVERY PARTNERS
  const fetchPartners = async (page = 1) => {
    try {
      setLoading(true);

      const res = await fetch(
        `${API_BASE}/DeliveryBoys/GetDeliveryBoys?PageNo=${page}&PageSize=10`,
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        },
      );

     const resJson = await res.json();

     if (resJson.code === 1) {
       const list = resJson.data?.deliveryBoys || [];

       const formatted = list.map((d) => ({
         id: d.deliveryBoyID,
         name: d.fullName,
         mobile: d.mobileNumber,
         email: d.email,
         address: d.address,
         isActive: d.isActive,
         joiningDate: d.dateOfJoining,
       }));

       setPartners(formatted);

       const total = resJson.data?.totalCount || 0;
       setTotalPages(Math.ceil(total / 10));
     }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners(currentPage);
  }, [currentPage]);

  // ✅ SEARCH
  const filtered = partners.filter(
    (p) =>
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mobile?.includes(searchQuery),
  );

  // 🎨 STATUS UI
const getStatusUI = (isActive) => {
  return isActive
    ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
    : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
};

const handleEditOpen = (partner) => {
  setSelectedPartner(partner);

  setForm({
    fullName: partner.name || "",
    email: partner.email || "",
    mobileNumber: partner.mobile || "",
    address: partner.address || "",
    aadharNo: "",
    dateOfBirth: "",
    dateOfJoining: partner.joiningDate ? partner.joiningDate.split("T")[0] : "",
  });

  setFiles({
    document: null,
    license: null,
  });

  setIsEditOpen(true);
};

const handleUpdate = async () => {
  try {
    setUpdating(true);

    const TOKEN = localStorage.getItem("token");

    const formData = new FormData();

    // ✅ STRICT DATE FORMAT
    const formatDate = (date) => {
      if (!date) return new Date().toISOString();
      return new Date(date).toISOString();
    };

    // ✅ REQUIRED FIELDS
    formData.append("DeliveryBoyID", selectedPartner.id);
    formData.append("UserId", "0");

    formData.append("FullName", form.fullName || "");
    formData.append("Email", form.email || "");
    formData.append("MobileNumber", form.mobileNumber || "");
    formData.append("Address", form.address || "");
    formData.append("AadharNo", form.aadharNo || "");

    formData.append("DateOfBirth", formatDate(form.dateOfBirth));
    formData.append("DateOfJoining", formatDate(form.dateOfJoining));

    // ✅ ONLY APPEND FILE IF EXISTS
    if (files.document) {
      formData.append("DocumentFile", files.document);
    }

    if (files.license) {
      formData.append("DrivinglicenceFile", files.license);
    }

    const res = await fetch(`${API_BASE}/DeliveryBoys/UpdateDeliveryBoys`, {
      method: "POST",
      headers: {
        Authorization: `bearer ${TOKEN}`,
      },
      body: formData,
    });

    const data = await res.json();
    console.log("UPDATE RESPONSE:", data);

    if (data.code === 1 || data.Code === 200) {
      toast.success("Updated successfully");
      setIsEditOpen(false);
      fetchPartners(currentPage);
    } else {
      toast.error(data.message || data.Message || "Update failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  } finally {
    setUpdating(false);
  }
};

const handleDelete = async () => {
  try {
    const TOKEN = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("DeliveryBoyID", deleteId);

    const res = await fetch(`${API_BASE}/DeliveryBoys/DeleteDeliveryBoy`, {
      method: "POST", // ✅ important
      headers: {
        Authorization: `bearer ${TOKEN}`,
      },
      body: formData,
    });

    const data = await res.json();
    console.log("DELETE RESPONSE:", data);

    if (data.Code === 200 || data.code === 1) {
      toast.success("Deleted successfully");
      setIsDeleteOpen(false);
      fetchPartners(currentPage);
    } else {
      toast.error(data.Message || "Delete failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-6 border rounded-xl shadow-sm bg-white dark:bg-gray-900 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* LEFT: TITLE */}
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-white">
              Delivery Partners
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage delivery partners
            </p>
          </div>

          {/* RIGHT: ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* SEARCH */}
            <div className="w-full sm:w-64">
              <Input
                className="h-10 w-full dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                placeholder="Search by name or mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* BUTTON */}
            <Button
              onClick={() => setOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto"
            >
              + Add Delivery Boy
            </Button>
          </div>
        </div>
      </Card>

      {/* CONTENT */}
      <Card className="p-0 overflow-hidden rounded-xl border shadow-sm bg-white dark:bg-gray-900 dark:border-gray-700">
        {/* LOADING / EMPTY */}
        {loading ? (
          <div className="flex justify-center items-center p-10">
            <Loader2 className="animate-spin w-5 h-5 text-gray-500" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-10">
            No delivery partners found
          </p>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                {/* HEADER */}
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-300 text-xs uppercase sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Mobile</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Joining</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

                {/* BODY */}
                <tbody>
                  {filtered.map((p, index) => (
                    <tr
                      key={p.id}
                      className={`
                  border-t transition
                  ${
                    index % 2 === 0
                      ? "bg-white dark:bg-gray-900"
                      : "bg-gray-50 dark:bg-gray-800"
                  }
                  hover:bg-gray-100 dark:hover:bg-gray-700
                `}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                        {p.name}
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {p.mobile}
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {p.email}
                      </td>

                      <td className="px-4 py-3 text-gray-500">
                        {new Date(p.joiningDate).toLocaleDateString()}
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusUI(
                            p.isActive,
                          )}`}
                        >
                          {p.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEditOpen(p)}
                            className="p-2 rounded-md border hover:bg-blue-50 dark:hover:bg-blue-900 transition"
                          >
                            <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          </button>

                          <button
                            onClick={() => {
                              setDeleteId(p.id);
                              setIsDeleteOpen(true);
                            }}
                            className="p-2 rounded-md border hover:bg-red-50 dark:hover:bg-red-900 transition"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE VIEW */}
            <div className="md:hidden p-4 space-y-3">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="border rounded-xl p-4 shadow-sm bg-gray-50 dark:bg-gray-800"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      {p.name}
                    </h3>

                    <span
                      className={`px-2 py-1 text-xs rounded-full ${getStatusUI(
                        p.isActive,
                      )}`}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="text-sm text-gray-500 mt-1">{p.mobile}</div>

                  <div className="text-sm text-gray-500">{p.email}</div>

                  <div className="text-sm text-gray-500 mt-2">
                    Joined: {new Date(p.joiningDate).toLocaleDateString()}
                  </div>

                  <div className="flex justify-end gap-2 mt-3">
                    <button
                      onClick={() => handleEditOpen(p)}
                      className="p-2 border rounded-md"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        setDeleteId(p.id);
                        setIsDeleteOpen(true);
                      }}
                      className="p-2 border rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      
      </Card>


      {/* pagination */}

<div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
  
  {/* LEFT - Previous */}
  <Button
    variant="outline"
    size="icon"
    disabled={currentPage === 1}
    onClick={() => setCurrentPage((prev) => prev - 1)}
    className="h-9 w-9"
  >
    <ChevronLeft className="w-4 h-4" />
  </Button>

  {/* MIDDLE - PAGE NUMBERS */}
  <div className="flex gap-2 flex-wrap justify-center">
    {Array.from({ length: totalPages }, (_, i) => {
      const pageNumber = i + 1;

      return (
        <Button
          key={pageNumber}
          variant={currentPage === pageNumber ? "default" : "outline"}
          onClick={() => setCurrentPage(pageNumber)}
          className={`
            w-9 h-9 text-sm
            ${currentPage === pageNumber 
              ? "bg-indigo-600 text-white hover:bg-indigo-700" 
              : "text-gray-600 dark:text-gray-300"}
          `}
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
    disabled={currentPage === totalPages}
    onClick={() => setCurrentPage((prev) => prev + 1)}
    className="h-9 w-9"
  >
    <ChevronRight className="w-4 h-4" />
  </Button>
</div>
      

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-full max-w-lg sm:max-w-2xl rounded-xl p-0 overflow-hidden bg-white dark:bg-gray-900">
          {/* HEADER */}
          <DialogHeader className="px-4 sm:px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold dark:text-white">
              Add Delivery Boy
            </DialogTitle>
          </DialogHeader>

          {/* BODY */}
          <div className="px-4 sm:px-6 py-5 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* PERSONAL DETAILS */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Personal Details
              </h3>

              {/* ✅ Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm">Full Name *</label>
                  <Input
                    name="fullName"
                    placeholder="Enter full name"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm">Email *</label>
                  <Input
                    name="email"
                    placeholder="Enter email"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm">Mobile *</label>
                  <Input
                    name="mobileNumber"
                    placeholder="Enter mobile number"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm">Aadhar No *</label>
                  <Input
                    name="aadharNo"
                    placeholder="Enter Aadhar number"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm">Date of Birth *</label>
                  <Input
                    type="date"
                    name="dateOfBirth"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm">Date of Joining *</label>
                  <Input
                    type="date"
                    name="dateOfJoining"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm">Address *</label>
                  <Input
                    name="address"
                    placeholder="Enter address"
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* DOCUMENTS */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Documents
              </h3>

              {/* ✅ Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* DOCUMENT */}
                <div className="space-y-2">
                  <label className="text-sm">Upload Document *</label>
                  <div className="border border-dashed rounded-lg p-3 sm:p-4 text-center">
                    <input
                      type="file"
                      name="document"
                      onChange={handleFileChange}
                      className="w-full text-xs sm:text-sm cursor-pointer"
                    />
                  </div>
                </div>

                {/* LICENSE */}
                <div className="space-y-2">
                  <label className="text-sm">Upload License *</label>
                  <div className="border border-dashed rounded-lg p-3 sm:p-4 text-center">
                    <input
                      type="file"
                      name="license"
                      onChange={handleFileChange}
                      className="w-full text-xs sm:text-sm cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <DialogFooter className="px-4 sm:px-6 py-4 border-t flex flex-col sm:flex-row gap-2 sm:justify-end">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              className="bg-indigo-600 text-white hover:bg-indigo-700 w-full sm:w-auto"
              onClick={handleAddDeliveryBoy}
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* update */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-lg dark:bg-gray-900 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              Edit Delivery Boy
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <Input
              className="dark:bg-gray-800 dark:text-white"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
            />
            <Input
              className="dark:bg-gray-800 dark:text-white"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
            <Input
              className="dark:bg-gray-800 dark:text-white"
              name="mobileNumber"
              value={form.mobileNumber}
              onChange={handleChange}
            />
            <Input
              className="dark:bg-gray-800 dark:text-white"
              name="aadharNo"
              value={form.aadharNo}
              onChange={handleChange}
            />

            <Input
              className="dark:bg-gray-800 dark:text-white"
              type="date"
              name="dateOfBirth"
              value={form.dateOfBirth}
              onChange={handleChange}
            />
            <Input
              className="dark:bg-gray-800 dark:text-white"
              type="date"
              name="dateOfJoining"
              value={form.dateOfJoining}
              onChange={handleChange}
            />

            <Input
              className="col-span-2 dark:bg-gray-800 dark:text-white"
              name="address"
              value={form.address}
              onChange={handleChange}
            />

            <div>
              <label className="text-sm text-gray-600 dark:text-gray-300">
                Document
              </label>
              <Input type="file" name="document" onChange={handleFileChange} />
            </div>

            <div>
              <label className="text-sm text-gray-600 dark:text-gray-300">
                Driving License
              </label>
              <Input type="file" name="license" onChange={handleFileChange} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>

            <Button onClick={handleUpdate} disabled={updating}>
              {updating ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="dark:bg-gray-900 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              Delete Delivery Boy
            </DialogTitle>
          </DialogHeader>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Are you sure you want to delete this delivery boy?
          </p>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              className="dark:border-gray-600 dark:text-white"
              onClick={() => setIsDeleteOpen(false)}
            >
              Cancel
            </Button>

            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
