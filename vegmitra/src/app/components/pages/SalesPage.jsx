import { useState } from "react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { useRef, useEffect } from "react";
import { Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { useToast } from "../ui/use-toast";

export function SalesPage() {
  const [customers, setCustomers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const dropdownRef = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    mobile: "",
    address: "",
  });
  const { toast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [billDate, setBillDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [billNo, setBillNo] = useState("");
  const [items, setItems] = useState([
    {
      product: "",
      productId: "",
      qty: 0,
      unit: "",
      price: 0,
      discount: 0,
      amount: 0,
    },
  ]);
  const [products, setProducts] = useState([]);
  const [activeRow, setActiveRow] = useState(null);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [billItems, setBillItems] = useState([]);
  const [addingItem, setAddingItem] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [packingAmount, setPackingAmount] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [remark, setRemark] = useState("");
  const [showPrintOption, setShowPrintOption] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [discount, setDiscount] = useState(0);

  // show users data
  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("token"); // 👈 get token from LS

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/CustomerMaster/GetCustomerMaster?PageNo=1&PageSize=10",
        {
          headers: {
            Authorization: `Bearer ${token}`, // 👈 dynamic token
          },
        },
      );

      const data = await res.json();
      setCustomers(data?.data?.customerlist || []);
      console.log(data?.data?.customerlist);
      setShowDropdown(true);
    } catch (err) {
      console.error("Error fetching customers:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Create customer
  const handleChange = (e) => {
    setNewCustomer({
      ...newCustomer,
      [e.target.name]: e.target.value,
    });
  };

  const createCustomer = async () => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("CustomerName", newCustomer.name);
      formData.append("MobileNo", newCustomer.mobile);
      formData.append("Address", newCustomer.address);
      formData.append("IsApplicable", true);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/CustomerMaster/AddCustomerMaster",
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
        toast.success("Customer added successfully");
        setShowModal(false);
        setNewCustomer({ name: "", mobile: "", address: "" });

        // 🔥 refresh dropdown
        fetchCustomers();
      } else {
        console.error("Failed:", data.message);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  // update customer
  const handleUpdateCustomer = async () => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("Id", editingCustomer.id);
      formData.append("CustomerName", newCustomer.name);
      formData.append("MobileNo", newCustomer.mobile);
      formData.append("Address", newCustomer.address);
      formData.append("IsApplicable", true);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/CustomerMaster/UpdateCustomerMasterCommand",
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
        toast.success(data.message || "Customer updated");

        setIsEditOpen(false);

        // 🔥 refresh list
        fetchCustomers();

        // 🔥 update selected customer if same
        if (selectedCustomer?.id === editingCustomer.id) {
          setSelectedCustomer({
            ...editingCustomer,
            customerName: newCustomer.name,
            mobileNo: newCustomer.mobile,
            address: newCustomer.address,
          });
        }
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  // delete customer
  const handleDeleteCustomer = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://great-haslett.180-179-212-43.plesk.page/CustomerMaster/DeleteCustomerMaster?Id=${deleteId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        toast.success(data.message || "Customer deleted");

        setIsDeleteOpen(false);

        // 🔥 refresh list
        fetchCustomers();

        // 🔥 reset selected if deleted
        if (selectedCustomer?.id === deleteId) {
          setSelectedCustomer(null);
        }
      } else {
        toast.error(data.message || "Delete failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  // Bill no
  const fetchBillNo = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Sales/GetNextBillNo",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        const newBillNo = data.data.billNo;

        setBillNo(newBillNo);

        // ✅ THIS LINE SAVES BILL NO
        localStorage.setItem("billNo", newBillNo);
      } else {
        console.error("Failed to fetch bill no");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Show selling product
  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Sales/GetItemDetails?PageNo=1&PageSize=10",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        setProducts(data.data.itemDetails || []);
        setShowProductDropdown(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setShowProductDropdown(false);
      setActiveRow(null);
    };

    document.addEventListener("click", handleClickOutside);

    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSelectProduct = (product, index) => {
    const updated = [...items];

    updated[index].product = product.productName;
    updated[index].productId = product.productID;
    updated[index].price = product.price;

    const qty = Number(updated[index].qty || 0);
    updated[index].amount = qty * product.price;

    setItems(updated);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];

    updated[index][field] = value;

    const qty = Number(updated[index].qty || 0);
    const price = Number(updated[index].price || 0);
    const discount = Number(updated[index].discount || 0);

    // ✅ FINAL CALCULATION
    updated[index].amount = qty * price - discount;

    setItems(updated);
  };

  // sell item
  const handleAddSalesItem = async (item) => {
    try {
      setAddingItem(true);

      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("BillNo", billNo);
      formData.append("ProductId", item.productId);
      formData.append("SellingUnitName", item.product); // name
      formData.append("Qty", item.qty);
      formData.append("Price", item.price);
      formData.append("Disc", item.discount);
      formData.append("Amount", item.amount);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Sales/AddSalesItem",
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
        toast.success("Item added");

        // 🔥 fetch updated bill items
        fetchBillDetails();

        // 🔥 reset input row
        setItems([
          {
            product: "",
            productId: "",
            qty: 0,
            unit: "",
            price: 0,
            discount: 0,
            amount: 0,
          },
        ]);
      } else {
        toast.error(data.message || "Failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setAddingItem(false);
    }
  };

  // fetch bill details
  const fetchBillDetails = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://great-haslett.180-179-212-43.plesk.page/Sales/GetSalesBillDetails?BillNo=${billNo}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        setBillItems(data.data.salesItem || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const storedBill = localStorage.getItem("billNo");

    if (storedBill) {
      setBillNo(storedBill); // ✅ reuse old bill
    } else {
      fetchBillNo(); // ✅ create new
    }
  }, []);

  useEffect(() => {
    if (billNo) {
      fetchBillDetails(); // ✅ reload items
    }
  }, [billNo]);

  const handleEditItem = (row) => {
    setEditItem(row);

    setItems([
      {
        product: row.productName,
        productId: row.productId,
        qty: row.qty,
        unit: row.unit || "",
        price: row.price,
        discount: row.disc,
        amount: row.amount,
      },
    ]);
  };

  const handleDeleteItem = async (row) => {
    console.log(row);
    try {
      console.log(row);
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://great-haslett.180-179-212-43.plesk.page/Sales/DeleteSalesItem?ProductId=${row.itemId}&BillNo=${row.billNo}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.code === 1) {
        toast.success("Item deleted");

        // refresh table
        fetchBillDetails();
      } else {
        toast.error(data.message || "Delete failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  const handleUpdateSalesItem = async (item) => {
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("Id", editItem.itemId); // ✅ IMPORTANT
      formData.append("BillNo", billNo);
      formData.append("ProductId", item.productId);
      formData.append("SellingUnitName", item.product);
      formData.append("Qty", item.qty);
      formData.append("Price", item.price);
      formData.append("Disc", item.discount);
      formData.append("Amount", item.amount);

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Sales/UpdateSalesItem",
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
        toast.success("Item updated");

        // refresh
        fetchBillDetails();

        // reset
        setEditItem(null);
        setItems([
          {
            product: "",
            productId: "",
            qty: 0,
            unit: "",
            price: 0,
            discount: 0,
            amount: 0,
          },
        ]);
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  const handleSaveBill = async () => {
    try {
      const token = localStorage.getItem("token");

      // ✅ validation
      if (!selectedCustomer) {
        toast.error("Select customer");
        return;
      }

      if (billItems.length === 0) {
        toast.error("Add at least one item");
        return;
      }

      const formData = new FormData();
      formData.append("BillNo", billNo);
      formData.append("BillDate", new Date(billDate).toISOString());
      formData.append("CustomerId", selectedCustomer.id);
      formData.append("TotalAmount", subtotal);
      formData.append("DiscountAmount", discountAmount);
      formData.append("PackingAmount", packingAmount);
      formData.append("PayAmount", finalAmount);
      formData.append("Remark", remark || "");

      const res = await fetch(
        "https://great-haslett.180-179-212-43.plesk.page/Sales/AddSales",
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
        toast.success("Bill saved successfully");
        setShowPrintOption(true);
        setIsSaved(true);
      } else {
        toast.error(data.message || "Save failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  const resetForm = () => {
    // clear UI
    setSelectedCustomer(null);
    setBillItems([]);

    setItems([
      {
        product: "",
        productId: "",
        qty: 0,
        unit: "",
        price: 0,
        discount: 0,
        amount: 0,
      },
    ]);

    // 🔥 remove old bill
    localStorage.removeItem("billNo");

    // 🔥 get new bill
    fetchBillNo();
  };

  useEffect(() => {
    const subtotal = billItems.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );

    // 🔥 only auto-fill if user has not changed it
    if (packingAmount === 0 && subtotal > 0) {
      const defaultPacking = subtotal * 0.02; // 2%
      setPackingAmount(Number(defaultPacking.toFixed(2)));
    }
  }, [billItems]);

  const subtotal = billItems.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

const cgst = subtotal * 0.025;
const sgst = subtotal * 0.025;

  const finalAmount = subtotal - discountAmount + packingAmount;



  const handleConfirmSave = () => {
    if (window.confirm("Do you want to save this bill?")) {
      handleSaveBill();
    }
  };

const handlePrint = () => {
  const printContent = document.getElementById("print-area").innerHTML;

  const newWindow = window.open("", "", "width=900,height=700");
  newWindow.document.write(`
    <html>
      <head>
        <title>Invoice</title>
      </head>
      <body>
        ${printContent}
      </body>
    </html>
  `);

  newWindow.document.close();
  newWindow.print();

  // ✅ IMPORTANT FIX
  handleNewBill(); // 🔥 reset + generate new bill
};

  const handleNewBill = () => {
    // UI state reset
    setIsSaved(false);
    setShowPrintOption(false);

    // Customer reset
    setSelectedCustomer(null);

    // Bill details reset
    setBillItems([]);
    setItems([
      {
        product: "",
        productId: "",
        qty: 0,
        unit: "",
        price: 0,
        discount: 0,
        amount: 0,
      },
    ]);

    // Amounts reset
    setPackingAmount(0);
    setDiscountAmount(0);
    setRemark("");

    // Date reset (optional)
    setBillDate(new Date().toISOString().split("T")[0]);

    // Bill number reset (important)
    localStorage.removeItem("billNo");
    fetchBillNo(); // get new bill no
  };

  return (
    <Card className="w-full max-w-full overflow-hidden p-3 sm:p-5 pb-24 rounded-xl border bg-white dark:bg-gray-800 shadow-sm">
      {/* HEADER */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {" "}
        {/* LEFT: CUSTOMER */}
        <div ref={dropdownRef} className="relative w-full lg:w-[320px]">
          {/* CLICK BOX */}
          <div
            onClick={(e) => {
              e.stopPropagation(); // 🔥 IMPORTANT
              fetchCustomers();
            }}
            className="border-l-4 border-blue-600 rounded-md bg-white dark:bg-gray-800 shadow-sm cursor-pointer w-full"
          >
            <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md">
              {/* TEXT */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                  Customer:
                </span>

                <span className="text-sm text-gray-700 dark:text-gray-200 truncate max-w-[160px] sm:max-w-none">
                  {selectedCustomer
                    ? selectedCustomer.customerName
                    : "Select Customer"}
                </span>
              </div>

              {/* ADD BUTTON */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowModal(true);
                }}
                className="bg-blue-600 text-white h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-900 dark:bg-white dark:text-black shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* DROPDOWN */}
          {showDropdown && (
            <div className="absolute top-full left-0 w-full bg-white dark:bg-gray-800 text-gray-800 dark:text-white border border-gray-200 dark:border-gray-700 rounded-md shadow-md mt-1 z-50 max-h-60 overflow-y-auto">
              {customers.map((cust) => (
                <div
                  key={cust.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition border-b dark:border-gray-700 last:border-none"
                >
                  <div
                    onClick={() => {
                      setSelectedCustomer(cust);
                      setShowDropdown(false);
                    }}
                    className="cursor-pointer flex-1"
                  >
                    <div className="font-medium text-gray-800 dark:text-white truncate">
                      {cust.customerName}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {cust.mobileNo}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCustomer(cust);
                        setNewCustomer({
                          name: cust.customerName,
                          mobile: cust.mobileNo,
                          address: cust.address,
                        });
                        setIsEditOpen(true);
                      }}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(cust.id);
                        setIsDeleteOpen(true);
                      }}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* RIGHT: BILL INFO */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {/* BILL DATE */}
          <div className="border-l-4 border-blue-600 px-3 sm:px-4 py-2 rounded-md text-sm bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
            <span className="text-gray-400 dark:text-gray-300 text-xs sm:text-sm">
              BILL DATE:
            </span>

            <input
              type="date"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              className="bg-transparent outline-none font-semibold text-sm"
            />
          </div>

          {/* BILL NO */}
          <div className="border-l-4 border-blue-600 px-3 sm:px-4 py-2 rounded-md text-sm bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
            <span className="text-gray-400 dark:text-gray-300 text-xs sm:text-sm">
              BILL NO:
            </span>

            <span className="font-semibold text-sm truncate">
              {billNo || "Loading..."}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-md border bg-white dark:bg-gray-700">
        {/* ✅ DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1f3c88] text-white text-xs">
              <tr>
                <th className="px-4 py-3 text-left">S.No.</th>
                <th className="px-4 py-3 text-left">Product name</th>
                <th className="px-4 py-3 text-left">QTY</th>
                <th className="px-4 py-3 text-left">PRICE</th>
                <th className="px-4 py-3 text-left">Discount</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {/* ✅ INPUT ROW (ALWAYS FIRST) */}
              {items.map((item, index) => (
                <tr
                  key={`input-${index}`}
                  className="border-t bg-blue-50 dark:bg-gray-800"
                >
                  <td className="px-4 py-3 text-center">{index + 1}</td>

                  {/* PRODUCT */}
                  <td className="px-4 py-3">
                    <select
                      value={item.productId || ""}
                      onChange={(e) => {
                        const selected = products.find(
                          (p) => p.productID === e.target.value,
                        );
                        if (selected) handleSelectProduct(selected, index);
                      }}
                      className="h-9 w-full border rounded-md px-2"
                    >
                      <option value="">Select Product</option>
                      {products.map((prod, i) => (
                        <option key={i} value={prod.productID}>
                          {prod.productName}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* QTY + UNIT */}
                  <td className="px-4 py-3 flex gap-2">
                    <Input
                      type="number"
                      value={item.qty}
                      onChange={(e) =>
                        handleItemChange(index, "qty", e.target.value)
                      }
                      className="h-9 w-20"
                    />

                    <select
                      value={item.unit || ""}
                      onChange={(e) =>
                        handleItemChange(index, "unit", e.target.value)
                      }
                      className="h-9 border rounded-md px-2"
                    >
                      <option value="">Unit</option>
                      <option value="kg">kg</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </td>

                  {/* PRICE */}
                  <td className="px-4 py-3">
                    <Input
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        handleItemChange(index, "price", e.target.value)
                      }
                      className="h-9"
                    />
                  </td>

                  {/* DISCOUNT */}
                  <td className="px-4 py-3">
                    <Input
                      type="number"
                      value={item.discount}
                      onChange={(e) =>
                        handleItemChange(index, "discount", e.target.value)
                      }
                      className="h-9"
                    />
                  </td>

                  {/* AMOUNT */}
                  <td className="px-4 py-3">
                    ₹ {item.amount?.toFixed(2) || "0.00"}
                  </td>

                  {/* ACTION */}
                  <td className="px-4 py-3 text-center">
                    <Button
                      size="sm"
                      onClick={() =>
                        editItem
                          ? handleUpdateSalesItem(item)
                          : handleAddSalesItem(item)
                      }
                      className="bg-blue-600 text-white px-4"
                    >
                      {editItem ? "Update Item" : "+ Add Item"}
                    </Button>
                  </td>
                </tr>
              ))}

              {/* ✅ SAVED ITEMS BELOW */}
              {billItems.map((item, index) => (
                <tr key={index} className="border-t">
                  {console.log(billItems)}
                  <td className="px-4 py-3 text-center">{index + 1}</td>

                  <td className="px-4 py-3">{item.productName}</td>

                  <td className="px-4 py-3">{item.qty}</td>

                  <td className="px-4 py-3">₹{item.price}</td>

                  <td className="px-4 py-3">₹{item.disc}</td>

                  <td className="px-4 py-3 font-semibold">₹{item.amount}</td>

                  <td className="px-4 py-3 text-center flex justify-center gap-2">
                    <button
                      onClick={() => handleEditItem(item)}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>

                    <button
                      onClick={() => handleDeleteItem(item)}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ✅ MOBILE CARD VIEW (NO SCROLL) */}
        <div className="md:hidden p-3 space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 shadow-sm space-y-3"
            >
              {/* HEADER */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold">Item #{index + 1}</span>

                <Button
                  size="sm"
                  onClick={() =>
                    editItem
                      ? handleUpdateSalesItem(item)
                      : handleAddSalesItem(item)
                  }
                  className="bg-blue-600 text-white text-xs"
                >
                  {editItem ? "Update" : "Add"}
                </Button>
              </div>

              {/* PRODUCT */}
              <div className="w-full">
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-300">
                  Product
                </label>
                <select
                  value={item.productId || ""}
                  onChange={(e) => {
                    const selected = products.find(
                      (p) => String(p.productID) === e.target.value,
                    );
                    if (selected) handleSelectProduct(selected, index);
                  }}
                  className="mt-1 w-full h-10 px-3 rounded-md border border-gray-300 dark:border-gray-700
               bg-white dark:bg-gray-800 text-gray-800 dark:text-white
               focus:outline-none focus:ring-2 focus:ring-blue-500
               transition-colors text-sm"
                >
                  <option value="" className="text-gray-400 dark:text-gray-500">
                    Select Product
                  </option>
                  {products.map((prod, i) => (
                    <option key={i} value={prod.productID}>
                      {prod.productName}
                    </option>
                  ))}
                </select>
              </div>

              {/* QTY + UNIT */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 dark:text-white">
                    Qty
                  </label>
                  <Input
                    type="number"
                    value={item.qty}
                    onChange={(e) =>
                      handleItemChange(index, "qty", e.target.value)
                    }
                    className="h-9 mt-1"
                  />
                </div>

                <div className="flex-1">
                  <label className="text-xs text-gray-500 dark:text-white">
                    Unit
                  </label>
                  <select
                    value={item.unit || ""}
                    onChange={(e) =>
                      handleItemChange(index, "unit", e.target.value)
                    }
                    className="w-full h-9 border rounded-md mt-1 px-2"
                  >
                    <option value="">Unit</option>
                    <option value="kg">kg</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>

              {/* PRICE + DISCOUNT */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 dark:text-white">
                    Price
                  </label>
                  <Input
                    type="number"
                    value={item.price}
                    onChange={(e) =>
                      handleItemChange(index, "price", e.target.value)
                    }
                    className="h-9 mt-1"
                  />
                </div>

                <div className="flex-1">
                  <label className="text-xs text-gray-500 dark:text-white">
                    Discount
                  </label>
                  <Input
                    type="number"
                    value={item.discount}
                    onChange={(e) =>
                      handleItemChange(index, "discount", e.target.value)
                    }
                    className="h-9 mt-1"
                  />
                </div>
              </div>

              {/* AMOUNT */}
              <div>
                <label className="text-xs text-gray-500 dark:text-white">
                  Amount
                </label>
                <div className="font-semibold text-gray-800 dark:text-white mt-1">
                  ₹ {item.amount?.toFixed(2) || "0.00"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ITEMS */}
      <div className="md:hidden px-3 pb-4 space-y-3">
        {billItems.length === 0 ? (
          <div className="text-center text-gray-400 dark:text-gray-500 text-sm py-6">
            No items added yet
          </div>
        ) : (
          billItems.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-gray-200 dark:border-gray-700 
        bg-white dark:bg-gray-800 shadow-sm p-4 transition hover:shadow-md"
            >
              {/* TOP ROW */}
              <div className="flex justify-between items-start">
                <div className="text-sm font-semibold text-gray-800 dark:text-white leading-tight">
                  {item.productName}
                </div>

                <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                  ₹{item.amount}
                </div>
              </div>

              {/* DETAILS */}
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
                <span>Qty: {item.qty}</span>
                <span>₹{item.price}</span>
                <span>Disc: ₹{item.disc}</span>
              </div>

              {/* DIVIDER */}
              <div className="border-t border-dashed border-gray-200 dark:border-gray-700 my-3" />

              {/* ACTIONS */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => handleEditItem(item)}
                  className="p-2 rounded-lg bg-blue-50 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-gray-600 transition"
                >
                  <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </button>

                <button
                  onClick={() => handleDeleteItem(item)}
                  className="p-2 rounded-lg bg-red-50 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-gray-600 transition"
                >
                  <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* SUBTOTAL */}
      <div className="bg-white dark:bg-gray-700 border rounded-xl shadow-sm px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          {/* LABEL */}
          <span className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-white uppercase tracking-wide">
            Subtotal
          </span>

          {/* VALUE */}
          <span className="text-base sm:text-lg font-bold text-blue-600 text-right">
            ₹ {subtotal.toFixed(2)}
          </span>
        </div>
      </div>

      {/* LOWER */}
      <div className="grid md:grid-cols-2 gap-6 ">
        {/* LEFT - REMARK */}
        <div className="bg-white dark:bg-gray-800 border rounded-xl p-4 shadow-sm">
          <label className="text-sm font-medium text-gray-600 dark:text-white">
            Remark
          </label>

          <textarea
            className="w-full mt-2 border border-gray-300 dark:border-gray-700 
      rounded-md p-2 bg-gray-50 dark:bg-gray-700 
      text-gray-900 dark:text-gray-100 
      placeholder-gray-400 dark:placeholder-gray-500 
      h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter remarks..."
          />
        </div>

        {/* RIGHT */}
        <div className="bg-white dark:bg-gray-800 border rounded-xl p-4 shadow-sm space-y-4">
          {/* PACKING */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-300 sm:w-40">
              Packing Charge:
            </label>

            <Input
              type="number"
              value={packingAmount}
              onChange={(e) => setPackingAmount(Number(e.target.value))}
              className="flex-1 h-9 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* DISCOUNT (FIXED - earlier wrong textarea) */}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-300 sm:w-40">
              Discount:
            </label>

            <Input
              type="number"
              value={discount || ""}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="flex-1 h-9 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* FINAL AMOUNT */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-300 sm:w-40">
              Final Amount:
            </label>

            <Input
              value={finalAmount.toFixed(2)}
              readOnly
              className="flex-1 h-9 bg-gray-100 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        text-blue-600 font-semibold"
            />
          </div>
        </div>
      </div>

      {/* TERMS */}
      <div className="bg-white dark:bg-gray-800 border rounded-xl p-4 shadow-sm">
        {/* LABEL */}
        <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Payment Term:{" "}
          <span className="text-blue-600 dark:text-blue-400">+</span>
        </label>

        {/* CONTENT */}
        <div
          className="mt-3 bg-gray-100 dark:bg-gray-800 
  text-gray-600 dark:text-gray-300 
  p-3 rounded-md text-sm leading-relaxed"
        >
          1. Goods once sold will not be taken back or exchanged
        </div>
      </div>

      {/* SAVE */}
      <div className="fixed bottom-0 left-0 w-full bg-white dark:bg-gray-900 border-t p-3 flex flex-col sm:flex-row gap-2 md:static md:bg-transparent md:border-0">
        {" "}
        {!isSaved ? (
          <Button
            onClick={handleConfirmSave}
            className="bg-blue-600 text-white w-full md:w-auto px-10 py-2"
          >
            Save
          </Button>
        ) : (
          <>
            <Button
              onClick={handlePrint}
              className="bg-green-600 text-white w-full md:w-auto px-6 py-2"
            >
              Print Bill
            </Button>

            <Button
              onClick={handleNewBill}
              className="bg-gray-700 text-white w-full md:w-auto px-6 py-2"
            >
              New Bill
            </Button>
          </>
        )}
      </div>

      <div id="print-area" className="print:block">
        <div className="mx-auto w-full max-w-[280px] text-[11px] font-mono text-black leading-tight">
          {/* HEADER */}
          <div className="text-center">
            <p className="font-bold text-[14px]">VEGMITRA</p>
            <p>(Private Limited)</p>
            <p>Near Palasia Square</p>
            <p>Indore - 452001</p>
            <p>Ph No.: 9876543210</p>
            <p>GSTIN: XXXXXXXX</p>
          </div>

          <hr className="border-dashed my-1" />

          {/* BILL INFO */}
          <div className="text-[10px]">
            <p>Invoice No: {billNo}</p>
            <p>Date: {billDate}</p>
          </div>

          <hr className="border-dashed my-1" />

          {/* TABLE HEADER */}
          <div className="flex justify-between font-semibold text-[10px] border-b border-dashed pb-1">
            <span className="w-[40%]">Item</span>
            <span className="w-[15%] text-center">Qty</span>
            <span className="w-[20%] text-center">Rate</span>
            <span className="w-[25%] text-center">Total</span>
          </div>

          {/* ITEMS */}
          {billItems.map((item, i) => (
            <div key={i} className="flex justify-between text-[10px] py-[2px]">
              <span className="w-[40%] break-words">{item.productName}</span>
              <span className="w-[15%] text-center">{item.qty}</span>
              <span className="w-[20%] text-right">
                {Number(item.price).toFixed(2)}
              </span>
              <span className="w-[25%] text-right">
                {Number(item.amount).toFixed(2)}
              </span>
            </div>
          ))}

          <hr className="border-dashed my-1" />

          {/* SUMMARY */}
          <div className="text-[10px] space-y-[2px]">
            <div className="flex justify-between">
              <span>Total Qty:</span>
              <span>
                {billItems.reduce(
                  (acc, item) => acc + Number(item.qty || 0),
                  0,
                )}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Sub Total:</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>CGST @2.5</span>
              <span>{cgst.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>SGST @2.5</span>
              <span>{sgst.toFixed(2)}</span>
            </div>

            {/* 🔥 TAX TOTAL (like your screenshot) */}
            <div className="flex justify-between border-t border-dashed pt-1">
              <span>S.Tax</span>
              <span>{(cgst + sgst).toFixed(2)}</span>
            </div>
          </div>

          <hr className="border-dashed my-1" />

          {/* FINAL TOTAL */}
          <div className="flex justify-between font-bold text-[12px]">
            <span>Total:</span>
            <span>{finalAmount.toFixed(2)}</span>
          </div>

          <hr className="border-dashed my-1" />

          {/* FOOTER */}
          <div className="text-center text-[10px] mt-1">
            <p>Thanks For Visit...</p>
          </div>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent
          className="max-w-md p-0 overflow-hidden 
    bg-white dark:bg-gray-900 
    text-gray-900 dark:text-gray-100 
    border border-gray-200 dark:border-gray-700 rounded-xl"
        >
          {/* HEADER */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold">Add Customer</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Enter customer details below
            </p>
          </div>

          {/* BODY */}
          <div className="px-6 py-4 space-y-4">
            <Input
              name="name"
              placeholder="Customer Name"
              value={newCustomer.name}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />

            <Input
              name="mobile"
              placeholder="Mobile Number"
              value={newCustomer.mobile}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />

            <Input
              name="address"
              placeholder="Address"
              value={newCustomer.address}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowModal(false)}
              className="border-gray-300 dark:border-gray-600"
            >
              Cancel
            </Button>

            <Button
              onClick={createCustomer}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5"
            >
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent
          className="max-w-md p-0 overflow-hidden 
    bg-white dark:bg-gray-900 
    text-gray-900 dark:text-gray-100 
    border border-gray-200 dark:border-gray-700 rounded-xl"
        >
          {/* HEADER */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold">Edit Customer</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Update customer details
            </p>
          </div>

          {/* BODY */}
          <div className="px-6 py-4 space-y-4">
            <Input
              name="name"
              placeholder="Customer Name"
              value={newCustomer.name}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />

            <Input
              name="mobile"
              placeholder="Mobile Number"
              value={newCustomer.mobile}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />

            <Input
              name="address"
              placeholder="Address"
              value={newCustomer.address}
              onChange={handleChange}
              className="h-10 bg-gray-50 dark:bg-gray-800 
        border border-gray-300 dark:border-gray-700 
        focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditOpen(false)}
              className="border-gray-300 dark:border-gray-600"
            >
              Cancel
            </Button>

            <Button
              onClick={handleUpdateCustomer}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5"
            >
              Update
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Customer</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-gray-600">
            Are you sure you want to delete this customer?
          </p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>

            <Button
              onClick={handleDeleteCustomer}
              className="bg-red-600 text-white"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
