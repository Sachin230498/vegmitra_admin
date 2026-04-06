import { useEffect, useState } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Eye, Loader2 } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter, // ✅ ADD THIS
} from "../ui/dialog";
   import { Search } from "lucide-react";

const API_BASE = "https://great-haslett.180-179-212-43.plesk.page";
//  https://great-haslett.180-179-212-43.plesk.page/DeliveryBoys/GetDeliveryBoys?PageNo=1&PageSize=10

export function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewData, setViewData] = useState([]);
  const [viewLoading, setViewLoading] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [partners, setPartners] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [assignLoading, setAssignLoading] = useState(false);
 const [selectedStatus, setSelectedStatus] = useState("all");
  const TOKEN = localStorage.getItem("token");

  // ✅ FETCH ORDERS
  const fetchOrders = async (page = 1) => {
    try {
      setLoading(true);

      const res = await fetch(
        `${API_BASE}/OrderManage/GetOrderDetails?PageNo=${page}&PageSize=10`,
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        },
      );

      const data = await res.json();
 console.log(data.data.orderDetails);
      if (data.code === 1) {
        const formatted = data.data.orderDetails.map((o) => {
          const matchedStatus = statuses.find((s) => s.status === o.status);

          return {
            id: o.orderId,
            orderId: `#${o.orderId}`,
            userId: o.userId,
            name: o.employeeName,
            mobile: o.mobileNo,
            slot: o.slot,
            orderDate: o.orderDate,
            amount: o.totalPayAmount,
            status: o.status,
            statusId: matchedStatus?.id || null,
          };
        });
        setOrders(formatted);
        setTotalPages(Math.ceil(data.data.totalCount / 10));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FETCH STATUS
  const fetchStatuses = async () => {
    try {
      const res = await fetch(`${API_BASE}/OrderManage/GetOrderStatus`, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      });

      const data = await res.json();
      if (data.code === 1) setStatuses(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatuses();
  }, []);

  useEffect(() => {
    if (statuses.length > 0) {
      fetchOrders(currentPage);
    }
  }, [currentPage, statuses]);

  // ✅ FILTER
   const filtered = orders.filter((o) => {
     const matchesSearch =
       o.orderId.includes(searchQuery) ||
       o.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
       o.mobile?.includes(searchQuery);

     const matchesStatus =
       selectedStatus === "all" || o.statusId?.toString() === selectedStatus;

     return matchesSearch && matchesStatus;
   });


  // 🎨 STATUS COLOR
  // 🎨 STATUS COLOR
  const getStatusColor = (status) => {
    const s = status?.toLowerCase();

    if (s?.includes("cart") || s?.includes("placed"))
      return "bg-yellow-100 text-yellow-700";

    if (s?.includes("confirmed") || s?.includes("prepared"))
      return "bg-blue-100 text-blue-700";

    if (s?.includes("out for delivery")) return "bg-purple-100 text-purple-700";

    if (s?.includes("delivered")) return "bg-green-100 text-green-700";

    if (s?.includes("cancel")) return "bg-red-100 text-red-700";

    return "bg-gray-100 text-gray-700";
  };

  // view model
  const handleView = async (orderId) => {
    try {
      setViewOpen(true);
      setViewLoading(true);

      const res = await fetch(
        `${API_BASE}/OrderManage/ViewItemDetails?OrderId=${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        setViewData(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setViewLoading(false);
    }
  };

  // fetch
  const fetchDeliveryPartners = async () => {
    try {
      setAssignLoading(true);


      // https://great-haslett.180-179-212-43.plesk.page/DeliveryBoys/GetDeliveryBoys?PageNo=1&PageSize=10

      const res = await fetch(
        `${API_BASE}/DeliveryBoys/GetDeliveryBoys?PageNo=1&PageSize=10`,
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        },
      );

      const data = await res.json();
console.log(data.data.deliveryBoys)
      if (data.code === 1) {
        setPartners(data.data.deliveryBoys);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAssignLoading(false);
    }
  };

  const assignDeliveryPartner = async (orderId, deliveryBoyID) => {
    const res = await fetch(
      `${API_BASE}/OrderManage/UpdateAssigneeDeliveryPartner`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({
          orderId: Number(orderId),
          deliveryBoyID: Number(deliveryBoyID),
        }),
      },
    );

    return await res.json();
  };

  const handleUpdateStatus = async (orderId, newStatusId) => {
    try {
      // 🔥 IF OUT FOR DELIVERY → OPEN MODAL
      if (Number(newStatusId) === 5) {
        setSelectedOrderId(orderId);
        fetchDeliveryPartners();
        setAssignOpen(true);
        return; // ❗ STOP here
      }

      setUpdatingId(orderId);

      const res = await fetch(`${API_BASE}/OrderManage/UpdateOrderStatus`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({
          orderId: Number(orderId),
          orderStatusId: Number(newStatusId),
        }),
      });

      const data = await res.json();

      if (data.code === 1) {
        fetchOrders(currentPage);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssign = async (deliveryBoyID) => {
    try {
      setAssignLoading(true);

      console.log("Assign:", selectedOrderId, deliveryBoyID);

      // ✅ STEP 1: Assign partner
      const assignRes = await assignDeliveryPartner(
        selectedOrderId,
        deliveryBoyID,
      );

      console.log("Assign API Response:", assignRes);

      if (assignRes.code !== 1) {
        alert(assignRes.message);
        return;
      }

      // ✅ STEP 2: DIRECT STATUS UPDATE (BYPASS LOGIC)
      const statusRes = await updateOrderStatusDirect(selectedOrderId, 5);

      console.log("Status API Response:", statusRes);

      if (statusRes.code === 1) {
        fetchOrders(currentPage);
        setAssignOpen(false);
      } else {
        alert(statusRes.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAssignLoading(false);
    }
  };

  const updateOrderStatusDirect = async (orderId, statusId) => {
    const res = await fetch(`${API_BASE}/OrderManage/UpdateOrderStatus`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${TOKEN}`,
      },
      body: JSON.stringify({
        orderId: Number(orderId),
        orderStatusId: Number(statusId),
      }),
    });

    return await res.json();
  };


  return (
    <div className="space-y-6">
      {/* HEADER */}

      <Card className="p-4 sm:p-6 flex flex-col gap-5 shadow-sm border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-700">
        {/* TOP SECTION */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* TITLE */}
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-white">
              Order Management
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
              View and manage orders, status and delivery
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* SEARCH */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-9 h-10 w-full rounded-md"
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* STATUS FILTER */}
            <Select
              value={selectedStatus}
              onValueChange={(value) => {
                setSelectedStatus(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px] h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statuses.map((s) => (
                  <SelectItem key={s.id} value={s.id.toString()}>
                    {s.status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* TABLE */}
      <Card className="p-0 overflow-hidden rounded-xl border shadow-sm bg-white dark:bg-gray-800">
        {loading ? (
          <div className="flex justify-center items-center p-10">
            <Loader2 className="animate-spin w-5 h-5 text-gray-500" />
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                {/* HEADER */}
                <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 text-xs uppercase sticky top-0 z-10 backdrop-blur">
                  <tr>
                    <th className="px-4 py-3 text-left">Order</th>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Employee</th>
                    <th className="px-4 py-3 text-left">Slot</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

                {/* BODY */}
                <tbody>
                  {filtered.map((order, index) => (
                    <tr
                      key={order.id}
                      className={`
                  border-t transition
                  ${
                    index % 2 === 0
                      ? "bg-white dark:bg-gray-800"
                      : "bg-gray-50 dark:bg-gray-900"
                  }
                  hover:bg-gray-100 dark:hover:bg-gray-700
                `}
                    >
                      {/* ORDER */}
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                        {order.orderId}
                      </td>

                      {/* USER */}
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {order.userId}
                        <div className="text-xs text-gray-400">
                          {order.mobile}
                        </div>
                      </td>

                      {/* EMPLOYEE */}
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {order.name}
                      </td>

                      {/* SLOT */}
                      <td className="px-4 py-3 text-gray-500">{order.slot}</td>

                      {/* STATUS */}
                      <td className="px-4 py-3">
                        <Select
                          value={order.statusId?.toString()}
                          onValueChange={(value) =>
                            handleUpdateStatus(order.id, value)
                          }
                          disabled={updatingId === order.id}
                        >
                          <SelectTrigger className="h-8 px-0 border-none shadow-none">
                            {updatingId === order.id ? (
                              <Loader2 className="animate-spin w-4 h-4" />
                            ) : (
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  order.status,
                                )}`}
                              >
                                {order.status}
                              </span>
                            )}
                          </SelectTrigger>

                          <SelectContent>
                            {statuses.map((s) => (
                              <SelectItem key={s.id} value={s.id.toString()}>
                                {s.status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>

                      {/* DATE */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {order.orderDate}
                      </td>

                      {/* AMOUNT */}
                      <td className="px-4 py-3 font-semibold text-gray-800 dark:text-white">
                        ₹{order.amount}
                      </td>

                      {/* ACTION */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleView(order.id)}
                          className="p-2 rounded-md border hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                        >
                          <Eye className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE VIEW */}
            <div className="md:hidden p-4 space-y-3">
              {filtered.map((order) => (
                <div
                  key={order.id}
                  className="border rounded-xl p-4 shadow-sm bg-gray-50 dark:bg-gray-700"
                >
                  {/* TOP */}
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      {order.orderId}
                    </h3>

                    {/* ✅ STATUS SELECT (FIXED) */}
                    <Select
                      value={order.statusId?.toString()}
                      onValueChange={(value) =>
                        handleUpdateStatus(order.id, value)
                      }
                      disabled={updatingId === order.id}
                    >
                      <SelectTrigger className="h-7 px-2 border-none shadow-none">
                        {updatingId === order.id ? (
                          <Loader2 className="animate-spin w-4 h-4" />
                        ) : (
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        )}
                      </SelectTrigger>

                      <SelectContent>
                        {statuses.map((s) => (
                          <SelectItem key={s.id} value={s.id.toString()}>
                            {s.status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* INFO */}
                  <div className="text-sm text-gray-500 mt-1">
                    {order.name} • {order.mobile}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
                    <p>
                      <strong>Slot:</strong> {order.slot}
                    </p>
                    <p>
                      <strong>Date:</strong> {order.orderDate}
                    </p>
                    <p>
                      <strong>Amount:</strong> ₹{order.amount}
                    </p>
                    <p>
                      <strong>User:</strong> {order.userId}
                    </p>
                  </div>

                  {/* ACTION */}
                  <div className="flex justify-end mt-3">
                    <button
                      onClick={() => handleView(order.id)}
                      className="p-2 border rounded-md"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* PAGINATION */}
      <div className="flex justify-center items-center gap-2 mt-4">
        {/* PREVIOUS */}
        <button
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={currentPage === 1}
          className="p-2 border rounded-md disabled:opacity-50"
        >
          <ChevronLeft size={16} />
        </button>

        {/* PAGE NUMBERS */}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-1 rounded-md text-sm ${
              currentPage === page ? "bg-indigo-600 text-white" : "border"
            }`}
          >
            {page}
          </button>
        ))}

        {/* NEXT */}
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage === totalPages}
          className="p-2 border rounded-md disabled:opacity-50"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="w-[95vw] sm:max-w-2xl lg:max-w-3xl rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl lg:text-2xl font-semibold">
              Order Details
            </DialogTitle>
          </DialogHeader>

          {viewLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="animate-spin w-7 h-7 text-gray-500" />
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4 max-h-[60vh] sm:max-h-[500px] overflow-y-auto pr-1">
              {viewData.length === 0 ? (
                <p className="text-center text-gray-500 text-sm sm:text-base">
                  No order details found
                </p>
              ) : (
                viewData.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl sm:rounded-2xl border bg-gray-50 hover:bg-gray-100 transition p-4 sm:p-5 lg:p-6 shadow-sm"
                  >
                    {/* 📱 Mobile View (stacked) */}
                    <div className="block sm:hidden space-y-2 text-sm">
                      <p>
                        <span className="text-gray-500">Product: </span>
                        <span className="font-medium">{item.productName}</span>
                      </p>
                      <p>
                        <span className="text-gray-500">Unit: </span>
                        <span className="font-medium">
                          {item.sellingUnitName}
                        </span>
                      </p>
                      <p>
                        <span className="text-gray-500">Remark: </span>
                        <span className="font-medium break-words">
                          {item.orderRemark || "-"}
                        </span>
                      </p>
                    </div>

                    {/* 💻 Tablet & Desktop View (grid) */}
                    <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-4 text-sm sm:text-base">
                      <div>
                        <p className="text-gray-500 mb-1">Product</p>
                        <p className="font-semibold text-gray-800 text-base lg:text-lg">
                          {item.productName}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500 mb-1">Unit</p>
                        <p className="font-semibold text-gray-800 text-base lg:text-lg">
                          {item.sellingUnitName}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500 mb-1">Remark</p>
                        <p className="font-semibold text-gray-800 text-base lg:text-lg break-words">
                          {item.orderRemark || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Assign Delivery <span className="text-indigo-600">Partner</span>
            </DialogTitle>
          </DialogHeader>

          {assignLoading ? (
            <div className="flex justify-center p-6">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <div className="space-y-3">
              {/* HEADER */}
              <div className="grid grid-cols-3 text-sm font-medium text-gray-500 border-b pb-2">
                <span>Full Name</span>
                <span>Mobile</span>
                <span className="text-center">Action</span>
              </div>

              {/* LIST */}
              {partners.map((p) => (
                <div
                  key={p.deliveryBoyID}
                  className="grid grid-cols-3 items-center text-sm border-b py-2"
                >
                  <span>{p.fullName}</span>
                  <span>{p.mobileNumber}</span>

                  <div className="flex justify-center">
                    <button
                      onClick={() => handleAssign(p.deliveryBoyID)}
                      className="px-3 py-1 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-4">
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
