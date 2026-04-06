import { Users, Package, ShoppingCart, DollarSign } from "lucide-react";
import { Card } from "../ui/card";
import { useState } from "react";

export function DashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("Last 3 months");

  const stats = [
    {
      label: "TOTAL USERS",
      value: "33",
      icon: Users,
      color: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      borderColor: "border-l-blue-500",
    },
    {
      label: "TOTAL PRODUCTS",
      value: "34",
      icon: Package,
      color: "bg-green-100 dark:bg-green-900/30",
      iconColor: "text-green-600 dark:text-green-400",
      borderColor: "border-l-green-500",
    },
    {
      label: "TOTAL ORDERS",
      value: "18",
      icon: ShoppingCart,
      color: "bg-purple-100 dark:bg-purple-900/30",
      iconColor: "text-purple-600 dark:text-purple-400",
      borderColor: "border-l-purple-500",
    },
    {
      label: "TOTAL SALES",
      value: "₹1,828.00",
      icon: DollarSign,
      color: "bg-yellow-100 dark:bg-yellow-900/30",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      borderColor: "border-l-yellow-500",
    },
  ];

  const periods = [
    "Last 30 days",
    "Last 3 months",
    "Last 6 months",
    "1 year",
    "2 years",
    "3 years",
  ];

  return (
    <div className="space-y-6">
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className={`p-4 border-l-4 ${stat.borderColor} bg-white dark:bg-gray-800`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.iconColor}`} />
                </div>

                <div>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* CHART */}
      <Card className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
              Sales Overview
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Showing {selectedPeriod}
            </p>
          </div>

          {/* FILTERS (SCROLLABLE ON MOBILE) */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {periods.map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs sm:text-sm border transition ${
                  selectedPeriod === period
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        {/* CHART AREA */}
        <div className="relative h-56 sm:h-64 pl-8 sm:pl-12">
          <svg
            className="w-full h-full"
            viewBox="0 0 800 250"
            preserveAspectRatio="none"
          >
            {/* GRID */}
            <g
              className="stroke-gray-200 dark:stroke-gray-700"
              strokeDasharray="3 3"
            >
              <line x1="0" y1="20" x2="800" y2="20" />
              <line x1="0" y1="70" x2="800" y2="70" />
              <line x1="0" y1="120" x2="800" y2="120" />
              <line x1="0" y1="170" x2="800" y2="170" />
              <line x1="0" y1="220" x2="800" y2="220" />
            </g>

            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6B7FE8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#6B7FE8" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M 0 170 Q 200 130, 400 110 T 800 70 L 800 250 L 0 250 Z"
              fill="url(#gradient)"
            />

            <path
              d="M 0 170 Q 200 130, 400 110 T 800 70"
              stroke="#6B7FE8"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>

          {/* Y AXIS */}
          <div className="absolute left-0 top-0 w-8 sm:w-12 h-full text-[10px] sm:text-xs text-gray-400">
            <span className="absolute top-[20px] -translate-y-1/2">₹10k</span>
            <span className="absolute top-[70px] -translate-y-1/2">₹7.5k</span>
            <span className="absolute top-[120px] -translate-y-1/2">₹5k</span>
            <span className="absolute top-[170px] -translate-y-1/2">₹2.5k</span>
            <span className="absolute top-[220px] -translate-y-1/2">₹0</span>
          </div>

          {/* X AXIS */}
          <div className="absolute bottom-0 left-8 sm:left-12 right-0 flex justify-between text-[10px] sm:text-xs text-gray-400 pr-2">
            <span>Jul</span>
            <span>Aug</span>
            <span>Sep</span>
          </div>
        </div>
      </Card>

      {/* WELCOME */}
      <Card className="p-4 sm:p-6 bg-white dark:bg-gray-800">
        <h3 className="text-lg sm:text-xl text-gray-900 dark:text-white mb-2">
          Welcome to VegMitra Admin
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Manage your grocery delivery operations from one place.
        </p>
      </Card>
    </div>
  );
}
