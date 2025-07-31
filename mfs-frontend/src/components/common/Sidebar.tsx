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
  TrendingUp,
  Settings,
  PieChart,
  CalendarDays,
  Target,
  Receipt,
  User,
  Mail,
  Camera,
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

const reportsItems = [
  {
    name: "Income",
    href: "/reports/income",
    icon: TrendingUp,
  },
  {
    name: "Expenses",
    href: "/reports/expenses",
    icon: Receipt,
  },
  {
    name: "Profit & Loss",
    href: "/reports/profit-loss",
    icon: PieChart,
  },
  {
    name: "Expected Collection",
    href: "/reports/expected-collection",
    icon: Target,
  },
  {
    name: "Total Collection",
    href: "/reports/total-collection",
    icon: DollarSign,
  },
  {
    name: "Week Days Sheet",
    href: "/reports/week-days-sheet",
    icon: CalendarDays,
  },
];

const settingsItems = [
  {
    name: "Profile",
    href: "/settings/profile",
    icon: User,
  },
  {
    name: "Email",
    href: "/settings/email",
    icon: Mail,
  },
  {
    name: "Profile Picture",
    href: "/settings/profile-picture",
    icon: Camera,
  },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedReports, setExpandedReports] = React.useState(false);
  const [expandedSettings, setExpandedSettings] = React.useState(false);

  const isActive = (href: string) => location.pathname === href;
  const isReportsActive = reportsItems.some(item => isActive(item.href));
  const isSettingsActive = settingsItems.some(item => isActive(item.href));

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

        <nav className="mt-5 flex-1 px-2 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                  ${
                    active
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
                    active
                      ? "text-blue-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  }
                `}
                />
                {item.name}
              </Link>
            );
          })}

          {/* Reports Section */}
          <div className="pt-4">
            <button
              onClick={() => setExpandedReports(!expandedReports)}
              className={`
                w-full group flex items-center justify-between px-2 py-2 text-sm font-medium rounded-md transition-colors
                ${
                  isReportsActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }
              `}
            >
              <div className="flex items-center">
                <BarChart3
                  className={`
                  mr-3 flex-shrink-0 h-5 w-5
                  ${
                    isReportsActive
                      ? "text-blue-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  }
                `}
                />
                Reports
              </div>
              <svg
                className={`h-4 w-4 transition-transform ${
                  expandedReports ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            
            {expandedReports && (
              <div className="ml-4 mt-1 space-y-1">
                {reportsItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`
                        group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                        ${
                          active
                            ? "bg-blue-50 text-blue-600"
                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                        }
                      `}
                      onClick={() => window.innerWidth < 1024 && onToggle()}
                    >
                      <Icon
                        className={`
                        mr-3 flex-shrink-0 h-4 w-4
                        ${
                          active
                            ? "text-blue-400"
                            : "text-gray-400 group-hover:text-gray-500"
                        }
                      `}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Settings Section */}
          <div className="pt-2">
            <button
              onClick={() => setExpandedSettings(!expandedSettings)}
              className={`
                w-full group flex items-center justify-between px-2 py-2 text-sm font-medium rounded-md transition-colors
                ${
                  isSettingsActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }
              `}
            >
              <div className="flex items-center">
                <Settings
                  className={`
                  mr-3 flex-shrink-0 h-5 w-5
                  ${
                    isSettingsActive
                      ? "text-blue-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  }
                `}
                />
                Settings
              </div>
              <svg
                className={`h-4 w-4 transition-transform ${
                  expandedSettings ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            
            {expandedSettings && (
              <div className="ml-4 mt-1 space-y-1">
                {settingsItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`
                        group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                        ${
                          active
                            ? "bg-blue-50 text-blue-600"
                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                        }
                      `}
                      onClick={() => window.innerWidth < 1024 && onToggle()}
                    >
                      <Icon
                        className={`
                        mr-3 flex-shrink-0 h-4 w-4
                        ${
                          active
                            ? "text-blue-400"
                            : "text-gray-400 group-hover:text-gray-500"
                        }
                      `}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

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
