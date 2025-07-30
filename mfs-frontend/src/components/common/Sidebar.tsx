import React from "react";
import { Users } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  UserPlus,
  Calculator,
  FileText,
  DollarSign,
  HandCoins,
  Calendar,
  FileSpreadsheet,
  LogOut,
  X,
  BarChart3,
  ClipboardList,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  userRole: string;
}

const navigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    name: "Forms",
    href: "/forms",
    icon: FileText,
  },
  {
    name: "Members",
    href: "/members",
    icon: UserPlus,
  },
  {
    name: "Groups",
    href: "/groups",
    icon: Users,
  },
  {
    name: "Loan Application",
    href: "/loan-application",
    icon: DollarSign,
  },
  {
    name: "Loan Collection",
    href: "/loan-collection",
    icon: HandCoins,
  },
  {
    name: "Loan Records",
    href: "/loan-records",
    icon: ClipboardList,
  },
  {
    name: "Daily Records",
    href: "/daily-records",
    icon: Calendar,
  },
  {
    name: "Loan Calculator",
    href: "/loan-calculator",
    icon: Calculator,
  },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gray-50 shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <h2 className="text-2xl font-semibold text-gray-800"> Reycan</h2>
          <button
            onClick={onToggle}
            className="lg:hidden p-1 rounded-md hover:bg-gray-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-5 flex-1 px-2 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                  ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }
                `}
                onClick={() => window.innerWidth < 1024 && onToggle()}
              >
                <Icon
                  className={`
                  mr-3 flex-shrink-0 h-5 w-5
                  ${
                    isActive
                      ? "text-blue-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  }
                `}
                />
                {item.name}
              </Link>
            );
          })}

          <button
            onClick={() => {
              // Clear all authentication data
              localStorage.removeItem("userRole");
              localStorage.removeItem("isAuthenticated");
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              localStorage.removeItem("accessToken");
              localStorage.removeItem("refreshToken");
              sessionStorage.clear();
              // Add any other keys you use for user session
              navigate("/signin");
            }}
            className="w-full group flex items-center px-2 py-2 text-sm font-medium rounded-md text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="mr-3 flex-shrink-0 h-5 w-5 text-red-400 group-hover:text-red-500" />
            Logout
          </button>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
