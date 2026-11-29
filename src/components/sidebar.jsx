import { useState, useEffect } from "react";
import img from "../assets/logo.jpeg";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  BarChart3,
  Settings,
  User,
  BookOpen,
  Tag,
  ShieldAlert,
  Grid,
  Layers,
  ChevronDown,
  Circle,
  Package,
  FileCheck,
  ShoppingCart,
  X,
} from "lucide-react";

export default function Sidebar({ isOpen, activePage, setActivePage, user, onClose }) {
  const [usersMenuOpen, setUsersMenuOpen] = useState(false);
  const [analyticsMenuOpen, setAnalyticsMenuOpen] = useState(false);
  const [inventoryMenuOpen, setInventoryMenuOpen] = useState(false);
  const [contentMenuOpen, setContentMenuOpen] = useState(false);

  // Auto-expand menus based on currently active path hash
  useEffect(() => {
    if (activePage && activePage.startsWith("users")) {
      setUsersMenuOpen(true);
    }
    const analyticsPages = [
      "user-analytics",
      "activity-logs",
      "search-analytics",
      "product-analytics",
      "login-analytics",
      "active-carts",
    ];
    if (activePage && analyticsPages.includes(activePage)) {
      setAnalyticsMenuOpen(true);
    }
    const inventoryPages = [
      "inventory",
      "inventory-history",
      "inventory-reports",
    ];
    if (activePage && inventoryPages.includes(activePage)) {
      setInventoryMenuOpen(true);
    }
    const contentPages = ["blogs", "banners", "popups", "promos", "campaigns"];
    if (activePage && contentPages.includes(activePage)) {
      setContentMenuOpen(true);
    }
  }, [activePage]);

  const toggleUsersMenu = (e) => {
    e.preventDefault();
    setUsersMenuOpen(!usersMenuOpen);
  };

  const toggleAnalyticsMenu = (e) => {
    e.preventDefault();
    setAnalyticsMenuOpen(!analyticsMenuOpen);
  };

  const toggleInventoryMenu = (e) => {
    e.preventDefault();
    setInventoryMenuOpen(!inventoryMenuOpen);
  };

  const toggleContentMenu = (e) => {
    e.preventDefault();
    setContentMenuOpen(!contentMenuOpen);
  };

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const isAnalyticsActive = [
    "user-analytics",
    "activity-logs",
    "search-analytics",
    "product-analytics",
    "login-analytics",
    "active-carts",
  ].includes(activePage);
  const isInventoryActive = [
    "inventory",
    "inventory-history",
    "inventory-reports",
  ].includes(activePage);
  const isContentActive = [
    "blogs",
    "banners",
    "popups",
    "promos",
    "campaigns",
  ].includes(activePage);

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white text-slate-600 border-r border-gray-200 transition-transform duration-300 flex flex-col
        lg:static lg:translate-x-0 lg:min-h-screen lg:transition-all lg:duration-300
        ${isOpen ? "translate-x-0 lg:w-64" : "-translate-x-full lg:w-20 lg:translate-x-0"}
      `}
    >
      {/* Brand Logo header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 gap-3 overflow-hidden">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-1.5 rounded-lg shrink-0 flex items-center justify-center w-10 h-10">
            <img
              src={img}
              alt="Solyug Energy Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <span
            className={`font-bold text-xl text-slate-800 tracking-wider transition-opacity duration-200 whitespace-nowrap ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Solyug Energy
          </span>
        </div>
        {/* Close button on mobile */}
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation items list */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {/* Dashboard Link */}
        <a
          href="#dashboard"
          onClick={() => setActivePage("dashboard")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "dashboard"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <LayoutDashboard size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Dashboard
          </span>
        </a>

        {/* B2B Collapsible Users Link */}
        <div className="space-y-1">
          <a
            href="#users"
            onClick={(e) => {
              if (isOpen) {
                toggleUsersMenu(e);
              } else {
                setActivePage("users");
              }
            }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
              activePage.startsWith("users") && !usersMenuOpen
                ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-4">
              <Users size={20} className="shrink-0" />
              <span
                className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
              >
                B2B Users
              </span>
            </div>
            {isOpen && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${usersMenuOpen ? "rotate-180" : ""}`}
              />
            )}
          </a>

          {/* Users Sub menu links */}
          {isOpen && usersMenuOpen && (
            <div className="pl-4 space-y-1 pt-1 animate-in slide-in-from-top-1 duration-150">
              <a
                href="#users"
                onClick={() => setActivePage("users")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "users"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "users"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                All Users
              </a>
              <a
                href="#users-active"
                onClick={() => setActivePage("users-active")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "users-active"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "users-active"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Active Users
              </a>
              <a
                href="#users-inactive"
                onClick={() => setActivePage("users-inactive")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "users-inactive"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "users-inactive"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Inactive Users
              </a>
              {isSuperAdmin && (
                <a
                  href="#users-deleted"
                  onClick={() => setActivePage("users-deleted")}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    activePage === "users-deleted"
                      ? "text-blue-600 bg-blue-50/50"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Circle
                    size={6}
                    className={
                      activePage === "users-deleted"
                        ? "fill-blue-600 text-blue-600"
                        : "text-slate-400"
                    }
                  />
                  Deleted Users
                </a>
              )}
            </div>
          )}
        </div>

        {/* Collapsible User Analytics Link */}
        <div className="space-y-1">
          <a
            href="#user-analytics"
            onClick={(e) => {
              if (isOpen) {
                toggleAnalyticsMenu(e);
              } else {
                setActivePage("user-analytics");
              }
            }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
              isAnalyticsActive && !analyticsMenuOpen
                ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-4">
              <BarChart3 size={20} className="shrink-0" />
              <span
                className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
              >
                User Analytics
              </span>
            </div>
            {isOpen && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${analyticsMenuOpen ? "rotate-180" : ""}`}
              />
            )}
          </a>

          {/* Analytics Sub menu links */}
          {isOpen && analyticsMenuOpen && (
            <div className="pl-4 space-y-1 pt-1 animate-in slide-in-from-top-1 duration-150">
              <a
                href="#user-analytics"
                onClick={() => setActivePage("user-analytics")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "user-analytics"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "user-analytics"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                User Analytics
              </a>
              <a
                href="#activity-logs"
                onClick={() => setActivePage("activity-logs")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "activity-logs"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "activity-logs"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Activity Logs
              </a>

              <a
                href="#active-carts"
                onClick={() => setActivePage("active-carts")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "active-carts"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "active-carts"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Active in-Carts
              </a>

              <a
                href="#search-analytics"
                onClick={() => setActivePage("search-analytics")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "search-analytics"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "search-analytics"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Search Analytics
              </a>
              <a
                href="#product-analytics"
                onClick={() => setActivePage("product-analytics")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "product-analytics"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "product-analytics"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Product Analytics
              </a>
              <a
                href="#login-analytics"
                onClick={() => setActivePage("login-analytics")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "login-analytics"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "login-analytics"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Login Analytics
              </a>
            </div>
          )}
        </div>

        {/* Products Link */}
        <a
          href="#products"
          onClick={() => setActivePage("products")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "products"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <ShoppingBag size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Products
          </span>
        </a>

        {/* Bulk Orders Link */}
        <a
          href="#bulk-orders"
          onClick={() => setActivePage("bulk-orders")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "bulk-orders"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <FileCheck size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Bulk Orders
          </span>
        </a>

        {/* Orders Link */}
        <a
          href="#orders"
          onClick={() => setActivePage("orders")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "orders"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <ShoppingCart size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Orders
          </span>
        </a>

        {/* Collapsible Inventory Link */}
        <div className="space-y-1">
          <a
            href="#inventory"
            onClick={(e) => {
              if (isOpen) {
                toggleInventoryMenu(e);
              } else {
                setActivePage("inventory");
              }
            }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
              isInventoryActive && !inventoryMenuOpen
                ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-4">
              <Package size={20} className="shrink-0" />
              <span
                className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
              >
                Inventory
              </span>
            </div>
            {isOpen && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${inventoryMenuOpen ? "rotate-180" : ""}`}
              />
            )}
          </a>

          {/* Inventory Sub menu links */}
          {isOpen && inventoryMenuOpen && (
            <div className="pl-4 space-y-1 pt-1 animate-in slide-in-from-top-1 duration-150">
              <a
                href="#inventory"
                onClick={() => setActivePage("inventory")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "inventory"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "inventory"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Stock Dashboard
              </a>
              <a
                href="#inventory-history"
                onClick={() => setActivePage("inventory-history")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "inventory-history"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "inventory-history"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Movement History
              </a>
              <a
                href="#inventory-reports"
                onClick={() => setActivePage("inventory-reports")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "inventory-reports"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "inventory-reports"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Stock Reports
              </a>
            </div>
          )}
        </div>

        {/* Categories Link */}
        <a
          href="#categories"
          onClick={() => setActivePage("categories")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "categories"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Grid size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Categories
          </span>
        </a>

        {/* Subcategories Link */}
        <a
          href="#subcategories"
          onClick={() => setActivePage("subcategories")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "subcategories"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Layers size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Subcategories
          </span>
        </a>

        {/* Content Management Collapsible Link */}
        <div className="space-y-1">
          <a
            href="#blogs"
            onClick={(e) => {
              if (isOpen) {
                toggleContentMenu(e);
              } else {
                setActivePage("blogs");
              }
            }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
              isContentActive && !contentMenuOpen
                ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-4">
              <BookOpen size={20} className="shrink-0" />
              <span
                className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
              >
                Content Management
              </span>
            </div>
            {isOpen && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${contentMenuOpen ? "rotate-180" : ""}`}
              />
            )}
          </a>

          {/* Content Management Sub menu links */}
          {isOpen && contentMenuOpen && (
            <div className="pl-4 space-y-1 pt-1 animate-in slide-in-from-top-1 duration-150">
              <a
                href="#blogs"
                onClick={() => setActivePage("blogs")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "blogs"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "blogs"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Blogs
              </a>
              <a
                href="#banners"
                onClick={() => setActivePage("banners")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "banners"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "banners"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Banner Management
              </a>
              <a
                href="#popups"
                onClick={() => setActivePage("popups")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "popups"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "popups"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Popup Management
              </a>
              <a
                href="#promos"
                onClick={() => setActivePage("promos")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "promos"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "promos"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Header Promos
              </a>
              <a
                href="#campaigns"
                onClick={() => setActivePage("campaigns")}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activePage === "campaigns"
                    ? "text-blue-600 bg-blue-50/50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Circle
                  size={6}
                  className={
                    activePage === "campaigns"
                      ? "fill-blue-600 text-blue-600"
                      : "text-slate-400"
                  }
                />
                Deals Campaigns
              </a>
            </div>
          )}
        </div>

        {/* Settings Link */}
        <a
          href="#settings"
          onClick={() => setActivePage("settings")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "settings"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Settings size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Settings
          </span>
        </a>
        {/* Coupons Link */}
        <a
          href="#coupons"
          onClick={() => setActivePage("coupons")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "coupons"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Tag size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Coupons
          </span>
        </a>

        {/* Our Profile Link */}
        <a
          href="#ourprofile"
          onClick={() => setActivePage("ourprofile")}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activePage === "ourprofile"
              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <User size={20} className="shrink-0" />
          <span
            className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
          >
            Our profile
          </span>
        </a>

        {/* Admin Management (SUPER_ADMIN only) */}
        {isSuperAdmin && (
          <a
            href="#admin-management"
            onClick={() => setActivePage("admin-management")}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
              activePage === "admin-management"
                ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <ShieldAlert size={20} className="shrink-0" />
            <span
              className={`font-medium whitespace-nowrap transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
            >
              Admin Management
            </span>
          </a>
        )}
      </nav>
    </aside>
  );
}
