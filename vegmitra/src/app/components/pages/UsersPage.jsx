import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Edit, Search, Plus } from "lucide-react";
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
import { useToast } from "../ui/use-toast";
 import { ChevronLeft, ChevronRight } from "lucide-react";


export function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [userName, setUserName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editUserId, setEditUserId] = useState(null);

  const { toast } = useToast();
 
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [roles, setRoles] = useState([]);
  const [userRole, setUserRole] = useState("");
  

  // FETCH USERS


  const validateForm = () => {
    if (!userName.trim()) {
      toast.error("User name is required");
      return false;
    }

    if (!mobile) {
      toast.error("Mobile number is required");
      return false;
    }

    if (!/^\d{10}$/.test(mobile)) {
      toast.error("Mobile number must be exactly 10 digits");
      return false;
    }

    if (!email) {
      toast.error("Email is required");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Invalid email format");
      return false;
    }

    return true;
  };



  
const fetchUsers = async (pageNo = 1, search = "") => {
  setLoading(true);
  try {
    const res = await fetch(
      `https://great-haslett.180-179-212-43.plesk.page/Login/GetUserRegistrationQuery?SearchText=${search}&PageNo=${pageNo}&PageSize=${pageSize}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      setUsers(data?.data?.userlist || []);

      const totalRecords = data?.data?.totalCount || 0;
      setTotalPages(Math.ceil(totalRecords / pageSize));
    } else {
      toast.error(data.message || "Failed to load users");
    }
  } catch (err) {
    console.error(err);
    toast.error("Error fetching users");
  }
  setLoading(false);
};

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(searchQuery);
    setPage(1); // reset page on new search
  }, 500);

  return () => clearTimeout(timer);
}, [searchQuery]);

useEffect(() => {
  fetchUsers(page, debouncedSearch);
}, [page, debouncedSearch]);


  // REGISTER USER
const handleRegister = async () => {
  if (!validateForm()) return;

  if (!userRole) {
    toast.error("Please select a role");
    return;
  }

  try {
    const res = await fetch(
      "https://great-haslett.180-179-212-43.plesk.page/Login/AddUserRegistration",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          mobileNo: mobile,
          userName,
          emailId: email,
          userRoleId: Number(userRole),
        }),
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      toast.success("User registered successfully");

      fetchUsers();
      setIsAddDialogOpen(false);

      // reset
      setUserName("");
      setMobile("");
      setEmail("");
      setUserRole("");
    } else {
      toast.error(data.message || "Registration failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};


  // update
const handleUpdate = async () => {
  if (!editUserId) {
    toast.error("Invalid user selected");
    return;
  }

  if (!validateForm()) return;

  try {
    const res = await fetch(
      "https://great-haslett.180-179-212-43.plesk.page/Login/UpdateUserRegister",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          id: editUserId,
          mobileNo: mobile,
          employeeName: userName,
          emailId: email,
        }),
      },
    );

    const data = await res.json();

    if (data.code === 1) {
      toast.success("User updated successfully");

      fetchUsers();
      setIsEditDialogOpen(false);

      // reset
      setEditUserId(null);
      setUserName("");
      setMobile("");
      setEmail("");
    } else {
      toast.error(data.message || "Update failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};


// fetch role from api
useEffect(() => {
  const fetchRoles = async () => {
    try {
      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Login/GetRoleMaster",
        {
          method: "GET",
          headers: {
           Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const result = await res.json();

      if (result.code === 1) {
        setRoles(result.data);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  fetchRoles();
}, []);


const getRoleName = (roleId) => {
  const role = roles.find((r) => r.id === roleId);
  return role ? role.roleType : "-";
};

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <Card className="p-4 sm:p-6 flex flex-col gap-4 shadow-sm border rounded-xl dark:bg-gray-800 dark:border-gray-700">
        {/* TOP SECTION */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* TITLE */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
              User Management
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">
              Manage user accounts and roles
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* SEARCH */}
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <Input
                className="pl-9 w-full sm:w-64 border-grey-600 bg-white shadow-md focus:shadow-lg transition-shadow duration-200"
                placeholder="Search by name mobile"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* ADD BUTTON */}
            <Button
              className="w-full sm:w-auto bg-blue-600 text-white hover:bg-gray-900 dark:bg-white dark:text-black"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>
        </div>
      </Card>

      {/* TABLE */}
      <Card className="p-0 rounded-xl border bg-white dark:bg-gray-800 shadow-sm">
        {/* ✅ DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-left text-xs text-gray-500 dark:text-gray-300 uppercase">
                <th className="px-6 py-3">USER ID</th>
                <th className="px-6 py-3">EMPLOYEE NAME</th>
                <th className="px-6 py-3">MOBILE NO</th>
                <th className="px-6 py-3">EMAIL ID</th>
                <th className="px-6 py-3">ROLE TYPE</th>
                <th className="px-6 py-3 text-center">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-6">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-gray-500">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.userId}
                    className="border-t hover:bg-gray-50 dark:hover:bg-gray-700/40 transition"
                  >
                    <td className="px-6 py-4">{user.userId}</td>
                    <td className="px-6 py-4">{user.employeeName || "-"}</td>
                    <td className="px-6 py-4">{user.mobileNo}</td>
                    <td className="px-6 py-4">{user.emailId}</td>
                    <td className="px-6 py-4">{user.roleType || "-"}</td>

                    <td className="px-6 py-4 text-center">
                      <button
                        className="p-2 rounded-md hover:bg-blue-100"
                        onClick={() => {
                          setEditUserId(user.userId);
                          setUserName(user.employeeName || "");
                          setMobile(user.mobileNo || "");
                          setEmail(user.emailId || "");
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4 text-blue-600" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ✅ MOBILE CARD VIEW */}
        <div className="md:hidden p-4 space-y-3">
          {loading ? (
            <p className="text-center text-sm">Loading users...</p>
          ) : (
            users.map((user) => (
              <div
                key={user.userId}
                className="border rounded-lg p-4 shadow-sm dark:border-gray-700"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-gray-800 dark:text-white">
                    {user.employeeName || "-"}
                  </h3>

                  <button
                    className="p-2 rounded-md hover:bg-blue-100"
                    onClick={() => {
                      setEditUserId(user.userId);
                      setUserName(user.employeeName || "");
                      setMobile(user.mobileNo || "");
                      setEmail(user.emailId || "");
                      setIsEditDialogOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4 text-blue-600" />
                  </button>
                </div>

                <p className="text-sm text-gray-500">📱 {user.mobileNo}</p>
                <p className="text-sm text-gray-500">📧 {user.emailId}</p>
                <p className="text-sm text-gray-500">
                  🏷 {user.roleType || "-"}
                </p>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* ✅ ADD PAGINATION HERE (OUTSIDE CARD) */}
      <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
        {/* PREVIOUS */}
        <Button
          variant="outline"
          size="icon"
          disabled={page === 1}
          onClick={() => setPage((prev) => prev - 1)}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {/* PAGE NUMBERS */}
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

        {/* NEXT */}
        <Button
          variant="outline"
          size="icon"
          disabled={page === totalPages}
          onClick={() => setPage((prev) => prev + 1)}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* ADD USER */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl p-0 overflow-hidden">
          {/* HEADER */}
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-bold">
              Register New User
            </DialogTitle>
          </DialogHeader>

          {/* BODY */}
          <div className="px-6 py-5 space-y-5">
            {/* USER NAME */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                User Name <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="Enter user name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="mt-2"
              />
            </div>

            {/* MOBILE */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder="Enter 10-digit mobile number"
                value={mobile}
                onChange={(e) =>
                  setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
              />
            </div>

            {/* EMAIL */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Email Address <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* ROLE */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                User Role <span className="text-red-500">*</span>
              </label>

              <Select value={userRole} onValueChange={setUserRole}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>

                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={String(role.id)}>
                      {role.roleType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* FOOTER */}
          <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>

            <Button
              className="bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={handleRegister}
            >
              Register
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update user */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl p-0 overflow-hidden">
          {/* HEADER */}
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold">
              Update User
            </DialogTitle>
          </DialogHeader>

          {/* BODY */}
          <div className="px-6 py-5 space-y-5">
            {/* USER NAME */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                User Name <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder="Enter user name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>

            {/* MOBILE */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder="Enter 10-digit mobile number"
                value={mobile}
                onChange={(e) =>
                  setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
              />
            </div>

            {/* EMAIL */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Email Address <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* FOOTER */}
          <DialogFooter className="px-6 py-4 border-t flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>

            <Button
              className="bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={handleUpdate}
            >
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
