import React, { useState, useEffect } from "react";
import {
  Plus,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  Check,
  XCircle,
  Trash2,
  Calendar,
  User,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  getForms,
  createForm,
  deleteForm,
  updateFormStatus,
  searchForms,
} from "../components/api/formApi";
import type {
  Form,
  CreateFormData,
  UpdateFormStatus,
} from "../components/types";
import { useToast } from "../components/ui/Toast";


const Forms = () => {
  const { toast } = useToast();
  const [forms, setForms] = useState<Form[]>([]);
  const [filteredForms, setFilteredForms] = useState<Form[]>([]);
  const [activeStatus, setActiveStatus] = useState<
    "issued" | "returned" | "expired" | "approved" | "rejected"
  >("issued");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Form[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [reasonAction, setReasonAction] = useState<"approve" | "reject" | "">(
    "",
  );
  const [reason, setReason] = useState("");
  const [approverName, setApproverName] = useState("");
  const [approvalDate, setApprovalDate] = useState(new Date().toISOString().split("T")[0]);
  const [returnerName, setReturnerName] = useState("");
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const itemsPerPage = 12;

  // Add form modal state
  const [formData, setFormData] = useState<CreateFormData>({
    full_name: "",
    phone_number: "",
    address: "",
    gender: "",
    form_price: "",
    reason: "",
    issued_by: "",
    date_issued: new Date().toISOString().split("T")[0],
    status: "issued", // Add status field with default value
  });

  useEffect(() => {
    fetchForms();
  }, []);

  useEffect(() => {
    filterFormsByStatus(activeStatus);
  }, [forms, activeStatus]);

  useEffect(() => {
    if (searchQuery) {
      const suggestions = forms
        .filter(
          (form) =>
            form.form_number
              .toLowerCase()
              .includes(searchQuery.toLowerCase()) ||
            form.full_name.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .slice(0, 5);
      setSearchSuggestions(suggestions);
    } else {
      setSearchSuggestions([]);
    }
  }, [searchQuery, forms]);

  // Auto-expire forms after 30 days
  useEffect(() => {
    const checkExpiredForms = async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const formsToExpire = forms.filter(form => {
        if (form.status !== 'issued') return false;
        const issuedDate = new Date(form.date_issued);
        return issuedDate < thirtyDaysAgo;
      });

      for (const form of formsToExpire) {
        try {
          await updateFormStatus(form.id, {
            status: "expired",
            reason: "Auto-expired after 30 days",
            expired_date: new Date().toISOString().split("T")[0]
          });
        } catch (error) {
          console.error(`Failed to auto-expire form ${form.form_number}:`, error);
        }
      }

      if (formsToExpire.length > 0) {
        await fetchForms(); // Refresh the list
      }
    };

    checkExpiredForms();
  }, [forms]);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const data = await getForms();
      setForms(data);
    } catch (error) {
      console.error('Error fetching forms:', error);
      toast({
        title: "Error",
        description: "Failed to fetch forms. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterFormsByStatus = (status: "issued" | "returned" | "expired" | "approved" | "rejected") => {
    const filtered = forms.filter((form) => form.status === status);
    setFilteredForms(filtered);
    setCurrentPage(1);
  };

  const handleStatusFilter = (status: "issued" | "returned" | "expired" | "approved" | "rejected") => {
    setActiveStatus(status);
  };

  const handleSearch = async (selectedForm?: Form) => {
    if (selectedForm) {
      setSearchQuery(`${selectedForm.form_number} - ${selectedForm.full_name}`);
      setFilteredForms([selectedForm]);
      setSearchSuggestions([]);
      setCurrentPage(1);
    } else if (searchQuery.trim()) {
      setLoading(true);
      try {
        const results = await searchForms(searchQuery, activeStatus);
        setFilteredForms(results);
        setCurrentPage(1);
      } catch (error) {
      console.error('Error searching forms:', error);
      toast({
        title: "Error",
        description: "Failed to search forms. Please try again.",
        variant: "destructive",
      });
      } finally {
        setLoading(false);
      }
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchSuggestions([]);
    filterFormsByStatus(activeStatus);
  };

  const handleAddForm = async () => {
    if (isSubmitting) return; // Prevent double submission
    
    try {
      setIsSubmitting(true);
      
      // Validate form data
      if (
        !formData.full_name ||
        !formData.phone_number ||
        !formData.address ||
        !formData.gender ||
        !formData.form_price ||
        !formData.issued_by
      ) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

      // Convert form price to number (remove commas first)
      const priceString = formData.form_price.toString().replace(/,/g, '');
      const price = Number(priceString);
      if (isNaN(price)) {
        toast({
          title: "Validation Error",
          description: "Please enter a valid form price",
          variant: "destructive",
        });
        return;
      }

      // Prepare submission data
      const submissionData = {
        ...formData,
        form_price: price,
        issued_by: formData.issued_by,
        date_issued:
          formData.date_issued || new Date().toISOString().split("T")[0],
        status: formData.status || "issued", // Include status in submission
      };

      // Submit to API
      const newForm = await createForm(submissionData);

      // Update state and reset form
      setForms((prev) => [...prev, newForm]);
      setFormData({
        full_name: "",
        phone_number: "",
        address: "",
        gender: "",
        form_price: "",
        reason: "",
        issued_by: "",
        date_issued: new Date().toISOString().split("T")[0],
        status: "issued", // Reset to default
      });
      setShowAddModal(false);
    } catch (error) {
      console.error("Form submission error:", error);
      alert(`Failed to create form: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewForm = (form: Form) => {
    setSelectedForm(form);
    setShowViewModal(true);
  };

  const handleDeleteForm = async (formId: number) => {
    if (confirm('Are you sure you want to delete this form?')) {
      try {
        await deleteForm(formId);
        setForms(prev => prev.filter(f => f.id !== formId));
        alert('Form deleted successfully');
      } catch (error) {
        console.error('Error deleting form:', error);
        alert('Failed to delete form');
      }
    }
  };

  const handleMarkAsReturned = () => {
    if (!selectedForm) return;
    setReturnerName("");
    setReturnDate(new Date().toISOString().split("T")[0]);
    setShowReturnModal(true);
  };

  const handleReturnSubmit = async () => {
    if (!selectedForm) return;
    
    if (!returnerName.trim()) {
      alert("Please enter the name of the person who received the form");
      return;
    }

    try {
      const updated = await updateFormStatus(selectedForm.id, {
        status: "returned",
        returned_date: returnDate,
        reason: `Received by ${returnerName} on ${returnDate}`
      });
      setForms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setShowReturnModal(false);
      setShowViewModal(false);
      setReturnerName("");
      setReturnDate(new Date().toISOString().split("T")[0]);
    } catch (error) {
      console.error('Error updating form status:', error);
      alert('Failed to update form status');
    }
  };

  const handleApprovalAction = (action: "approve" | "reject") => {
    if (!selectedForm) return;
    
    // Allow approval/rejection for returned forms OR expired forms
    if (selectedForm.status !== "returned" && selectedForm.status !== "expired") {
      alert("Only returned or expired forms can be approved or rejected");
      return;
    }

    setReasonAction(action);
    setApproverName("");
    setApprovalDate(new Date().toISOString().split("T")[0]);
    setReason("");
    setShowReasonModal(true);
  };

  const handleReasonSubmit = async () => {
    if (!selectedForm) return;
    
    if (!approverName.trim()) {
      alert("Please enter the approver name");
      return;
    }

    try {
      let status: UpdateFormStatus["status"];
      let updateData: UpdateFormStatus;
      if (reasonAction === "approve") {
        status = "approved";
        updateData = {
          status,
          reason,
          approved_by: approverName,
          approved_date: approvalDate
        };
      } else {
        status = "rejected";
        updateData = {
          status,
          reason,
          approved_by: approverName,
          approved_date: approvalDate
        };
      }

      const updated = await updateFormStatus(selectedForm.id, updateData);
      setForms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setShowReasonModal(false);
      setShowViewModal(false);
      setReason("");
      setApproverName("");
      setApprovalDate(new Date().toISOString().split("T")[0]);
    } catch (error) {
      console.error('Error updating form status:', error);
      alert('Failed to update form status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "issued":
        return "bg-blue-100 text-blue-800";
      case "returned":
        return "bg-yellow-100 text-yellow-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-200 text-red-900";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getButtonColor = (status: string) => {
    switch (status) {
      case "returned":
        return activeStatus === status
          ? "bg-yellow-500 text-white"
          : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200";
      case "expired":
        return activeStatus === status
          ? "bg-red-500 text-white"
          : "bg-red-100 text-red-700 hover:bg-red-200";
      case "approved":
        return activeStatus === status
          ? "bg-green-500 text-white"
          : "bg-green-100 text-green-700 hover:bg-green-200";
      case "rejected":
        return activeStatus === status
          ? "bg-red-700 text-white"
          : "bg-red-200 text-red-900 hover:bg-red-300";
      default:
        return activeStatus === status
          ? "bg-blue-500 text-white"
          : "bg-blue-100 text-blue-700 hover:bg-blue-200";
    }
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getStatusDate = (form: Form) => {
    switch (form.status) {
      case "approved":
        return form.approved_date || form.status_date;
      case "returned":
        return form.returned_date || form.status_date;
      case "expired":
        return form.expired_date || form.status_date;
      default:
        return form.date_issued;
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredForms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentForms = filteredForms.slice(startIndex, endIndex);

  // Format number with commas
  const formatNumberWithCommas = (value: string | number): string => {
    if (!value) return '';
    const stringValue = value.toString().replace(/,/g, '');
    const numberValue = parseFloat(stringValue);
    if (isNaN(numberValue)) return stringValue;
    return numberValue.toLocaleString();
  };

  // Handle form price input with comma formatting
  const handleFormPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, '');
    const formattedValue = formatNumberWithCommas(value);
    setFormData({ ...formData, form_price: formattedValue });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Forms Management
            </h1>
            <p className="text-gray-600">
              Manage and track loan application forms
            </p>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-lg shadow-sm mb-6 p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full">
              {/* Status Filter Buttons */}
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <button
                  onClick={() => handleStatusFilter("issued")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("issued")}`}
                >
                  Issued
                </button>
                <button
                  onClick={() => handleStatusFilter("approved")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("approved")}`}
                >
                  Approved
                </button>
                <button
                  onClick={() => handleStatusFilter("returned")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("returned")}`}
                >
                  Returned
                </button>
                <button
                  onClick={() => handleStatusFilter("expired")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("expired")}`}
                >
                  Expired
                </button>
                <button
                  onClick={() => handleStatusFilter("rejected")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("rejected")}`}
                >
                  Rejected
                </button>
              </div>

              {/* Search and Add Button */}
              <div className="flex flex-col sm:flex-row items-stretch gap-2 w-full sm:w-auto">
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search by Form Number or Name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                    />
                    {searchQuery && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {searchSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg mt-1 shadow-lg z-10">
                      {searchSuggestions.map((suggestion) => (
                        <div
                          key={suggestion.id}
                          onClick={() => handleSearch(suggestion)}
                          className="px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium">
                            {suggestion.form_number}
                          </div>
                          <div className="text-sm text-gray-600">
                            {suggestion.full_name}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Form
                </button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          )}

          {/* Table */}
          {!loading && (
            <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
              <div className="min-w-[700px] sm:min-w-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Form Number
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Full Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone Number
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Address
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Gender
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Form Price
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Issue Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentForms.map((form) => (
                      <tr key={form.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                          {form.form_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {form.full_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {form.phone_number}
                        </td>
                        <td className="px-6 py-4 text-gray-900">
                          {form.address}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {form.gender}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {formatCurrency(Number(form.form_price))}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {form.date_issued}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(form.status)}`}
                          >
                            {form.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {getStatusDate(form)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewForm(form)}
                              className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                            >
                              <Eye className="h-4 w-4" />
                              View
                            </button>
                            <button
                              onClick={() => handleDeleteForm(form.id)}
                              className="text-red-600 hover:text-red-900 flex items-center gap-1"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-2 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, filteredForms.length)} of{" "}
                  {filteredForms.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Form Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-lg font-semibold text-blue-800">Add New Form</h3>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={formData.full_name}
                          onChange={(e) =>
                            setFormData({ ...formData, full_name: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter full name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone_number}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              phone_number: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="+255 XXX XXX XXX"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Address
                      </label>
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter address"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Gender
                        </label>
                        <select
                          value={formData.gender}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              gender: e.target.value as "Male" | "Female",
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Date Issued
                        </label>
                        <input
                          type="date"
                          value={formData.date_issued}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              date_issued: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Form Price (TZS)
                        </label>
                        <input
                          type="text"
                          value={formData.form_price}
                          onChange={handleFormPriceChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter form price"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Issued By
                      </label>
                      <input
                        type="text"
                        value={formData.issued_by}
                        onChange={(e) =>
                          setFormData({ ...formData, issued_by: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter issuer name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value as "issued" | "approved" | "rejected" | "returned" | "expired" })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="issued">Issued</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="returned">Returned</option>
                        <option value="expired">Expired</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleAddForm}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                      disabled={
                        !formData.full_name ||
                        !formData.phone_number ||
                        !formData.address ||
                        !formData.gender ||
                        !formData.form_price ||
                        !formData.issued_by ||
                        !formData.date_issued ||
                        isSubmitting
                      }
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="h-4 w-4 mr-2" />
                      )}
                      {isSubmitting ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* View Form Modal */}
          {showViewModal && selectedForm && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-xl font-semibold text-blue-800">Form Details</h3>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  {/* Section 1: General Information */}
                  <div className="mb-6">
                    <h4 className="text-lg font-medium mb-4 flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      General Information
                    </h4>
                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Form Number
                        </label>
                        <p className="text-lg font-semibold">
                          {selectedForm.form_number}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Full Name
                        </label>
                        <p className="text-lg">{selectedForm.full_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Phone Number
                        </label>
                        <p className="text-lg">{selectedForm.phone_number}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Address
                        </label>
                        <p className="text-lg">{selectedForm.address}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Gender
                        </label>
                        <p className="text-lg">{selectedForm.gender}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Form Price
                        </label>
                        <p className="text-lg">
                          {formatCurrency(Number(selectedForm.form_price))}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Status
                        </label>
                        <p className="text-lg">{selectedForm.status}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Issued By
                        </label>
                        <p className="text-lg">{selectedForm.issued_by}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Date Issued
                        </label>
                        <p className="text-lg">{selectedForm.date_issued}</p>
                      </div>
                      {selectedForm.reason && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Reason
                          </label>
                          <p className="text-lg">{selectedForm.reason}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <hr className="my-6" />
                  {/* Section 2: Status Actions */}
                  <div className="mb-6">
                    <h4 className="text-lg font-medium mb-4 flex items-center gap-2">
                      <Check className="h-5 w-5" />
                      Status Actions
                    </h4>
                    <div className="flex gap-3">
                      {selectedForm.status === "issued" && (
                        <button
                          onClick={handleMarkAsReturned}
                          className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Check className="h-4 w-4" />
                          Mark as Returned
                        </button>
                      )}
                      {(selectedForm.status === "returned" || selectedForm.status === "expired") && (
                        <>
                          <button
                            onClick={() => handleApprovalAction("approve")}
                            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <Check className="h-4 w-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleApprovalAction("reject")}
                            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <XCircle className="h-4 w-4" />
                            Reject
                          </button>
                        </>
                      )}
                      {selectedForm.status !== "issued" && selectedForm.status !== "returned" && selectedForm.status !== "expired" && (
                        <div className="flex items-center gap-2 text-gray-500">
                          <AlertCircle className="h-4 w-4" />
                          <span>No actions available for {selectedForm.status} forms</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Return Modal */}
          {showReturnModal && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-md w-full border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-lg font-semibold text-blue-800">
                    Mark Form as Returned
                  </h3>
                  <button
                    onClick={() => setShowReturnModal(false)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Received By
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          value={returnerName}
                          onChange={(e) => setReturnerName(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter name of person who received the form"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date Received
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleReturnSubmit}
                      className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 transition-colors"
                      disabled={!returnerName.trim()}
                    >
                      Mark as Returned
                    </button>
                    <button
                      onClick={() => setShowReturnModal(false)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reason Modal */}
          {showReasonModal && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-md w-full border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-lg font-semibold text-blue-800">
                    {reasonAction === "approve"
                      ? "Approval Details"
                      : "Rejection Details"}
                  </h3>
                  <button
                    onClick={() => setShowReasonModal(false)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {reasonAction === "approve" ? "Approver Name" : "Rejector Name"}
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          value={approverName}
                          onChange={(e) => setApproverName(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder={`Enter ${reasonAction === "approve" ? "approver" : "rejector"} name`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {reasonAction === "approve" ? "Approval Date" : "Rejection Date"}
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="date"
                          value={approvalDate}
                          onChange={(e) => setApprovalDate(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {reasonAction === "approve"
                          ? "Reason for Approval"
                          : "Reason for Rejection"}
                      </label>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder={`Enter ${reasonAction === "approve" ? "approval" : "rejection"} reason...`}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleReasonSubmit}
                      className={`flex-1 text-white py-2 px-4 rounded-lg transition-colors ${
                        reasonAction === "approve"
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                      disabled={!approverName.trim()}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setShowReasonModal(false)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
};

export default Forms;
