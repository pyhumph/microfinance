import React from "react";
import { Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  UserPlus,
  Calculator,
  FileText,
  CheckSquare,
  DollarSign,
  HandCoins,
  Calendar,
  FileSpreadsheet,
  CheckCircle,
  LogOut,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  userRole: string;
}

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
    roles: ["admin", "loan-officer"],
  },
  {
    name: "Members",
    href: "/register-member",
    icon: UserPlus,
    roles: ["admin", "loan-officer"],
  },
  {
    name: "Groups",
    href: "/groups",
    icon: Users,
    roles: ["admin", "loan-officer"],
  },
  {
    name: "Loan Calculator",
    href: "/loan-calculator",
    icon: Calculator,
    roles: ["admin", "loan-officer"],
  },
  {
    name: "Form Management",
    href: "/form-management",
    icon: FileText,
    roles: ["admin", "loan-officer"],
  },
  {
    name: "Form Review",
    href: "/form-review",
    icon: CheckSquare,
    roles: ["admin"],
  },
  {
    name: "Loan Application",
    href: "/approve-loan",
    icon: DollarSign,
    roles: ["admin"],
  },
  {
    name: "Loan Collection",
    href: "/loan-collection",
    icon: HandCoins,
    roles: ["admin", "loan-officer"],
  },
  // {
  //   name: "Daily Records",
  //   href: "/daily-records",
  //   icon: Calendar,
  //   roles: ["admin", "loan-officer"],
  // },
  {
    name: "Loan Records",
    href: "/loan-records",
    icon: FileSpreadsheet,
    roles: ["admin", "loan-officer"],
  },
  // {
  //   name: "Fully Paid Loans",
  //   href: "/fully-paid-loans",
  //   icon: CheckCircle,
  //   roles: ["admin", "loan-officer"],
  // },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, userRole }) => {
  const location = useLocation();

  const filteredItems = navigationItems.filter((item) =>
    item.roles.includes(userRole.toLowerCase())
  );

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
          {filteredItems.map((item) => {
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
              localStorage.removeItem("userRole");
              localStorage.removeItem("isAuthenticated");
              window.location.href = "/login";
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
