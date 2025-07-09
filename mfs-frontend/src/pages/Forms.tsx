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
  Edit,
  Trash2,
} from "lucide-react";
import {
  getForms,
  createForm,
  updateForm,
  deleteForm,
  updateFormStatus,
  searchForms,
} from "../components/api/formApi";
import type {
  Form,
  CreateFormData,
  UpdateFormStatus,
} from "../components/types";
import Layout from "../components/common/Layout";

const Forms = () => {
  const [forms, setForms] = useState<Form[]>([]);
  const [filteredForms, setFilteredForms] = useState<Form[]>([]);
  const [activeStatus, setActiveStatus] = useState<
    "issued" | "returned" | "expired"
  >("issued");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Form[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [reasonAction, setReasonAction] = useState<"approve" | "reject" | "">(
    "",
  );
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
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

  const fetchForms = async () => {
    setLoading(true);
    try {
      const data = await getForms();
      setForms(data);
    } catch (error) {
      console.error('Error fetching forms:', error);
      alert('Failed to fetch forms');
    } finally {
      setLoading(false);
    }
  };

  const filterFormsByStatus = (status: "issued" | "returned" | "expired") => {
    const filtered = forms.filter((form) => form.status === status);
    setFilteredForms(filtered);
    setCurrentPage(1);
  };

  const handleStatusFilter = (status: "issued" | "returned" | "expired") => {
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
        alert('Failed to search forms');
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

  const validateForm = () => {
    const requiredFields = [
      "full_name",
      "phone_number",
      "address",
      "gender",
      "form_price",
    ];
    const missingFields = requiredFields.filter((field) => !formData[field]);

    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(", ")}`);
      return false;
    }

    if (isNaN(Number(formData.form_price))) {
      alert("Form price must be a valid number");
      return false;
    }

    return true;
  };

  const handleAddForm = async () => {
    try {
      // Validate form data
      if (
        !formData.full_name ||
        !formData.phone_number ||
        !formData.address ||
        !formData.gender ||
        !formData.form_price
      ) {
        alert("Please fill in all required fields");
        return;
      }

      // Convert form price to number
      const price = Number(formData.form_price);
      if (isNaN(price)) {
        alert("Please enter a valid form price");
        return;
      }

      // Prepare submission data
      const submissionData = {
        ...formData,
        form_price: price,
        issued_by: formData.issued_by || "System",
        date_issued:
          formData.date_issued || new Date().toISOString().split("T")[0],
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
        issued_by: "System",
        date_issued: new Date().toISOString().split("T")[0],
      });
      setShowAddModal(false);
    } catch (error) {
      console.error("Form submission error:", error);
      alert(`Failed to create form: ${error.message}`);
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

  const handleReceived = async () => {
    if (!selectedForm) return;
    try {
      const updated = await updateFormStatus(selectedForm.id, {
        status: "returned",
      });
      setForms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setShowViewModal(false);
    } catch (error) {
      console.error('Error updating form status:', error);
      alert('Failed to update form status');
    }
  };

  const handleApprovalAction = (action: "approve" | "reject") => {
    setReasonAction(action);
    setShowReasonModal(true);
  };

  const handleReasonSubmit = async () => {
    if (!selectedForm) return;
    try {
      const status: UpdateFormStatus["status"] =
        reasonAction === "approve" ? "expired" : "returned";
      const updated = await updateFormStatus(selectedForm.id, { status, reason });
      setForms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setShowReasonModal(false);
      setShowViewModal(false);
      setReason("");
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
      default:
        return activeStatus === status
          ? "bg-blue-500 text-white"
          : "bg-blue-100 text-blue-700 hover:bg-blue-200";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-TZ", {
      style: "currency",
      currency: "TZS",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Pagination
  const totalPages = Math.ceil(filteredForms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentForms = filteredForms.slice(startIndex, endIndex);

  return (
    <Layout userRole="">
      <div className="min-h-screen bg-gray-50 p-6">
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
          <div className="bg-white rounded-lg shadow-sm mb-6 p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              {/* Status Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleStatusFilter("issued")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${getButtonColor("issued")}`}
                >
                  Issued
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
              </div>

              {/* Search and Add Button */}
              <div className="flex items-center gap-4">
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
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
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
                        Status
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
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(form.status)}`}
                          >
                            {form.status}
                          </span>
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
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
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
            <div className="fixed inset-0 bg-gray-50 bg-opacity-20 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-md w-full p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Add New Form</h3>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-4">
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
                      type="number"
                      value={formData.form_price}
                      onChange={(e) =>
                        setFormData({ ...formData, form_price: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter form price"
                    />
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
                      !formData.date_issued
                    }
                  >
                    Save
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
          )}

          {/* View Form Modal */}
          {showViewModal && selectedForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold">Form Details</h3>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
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
                    <button
                      onClick={() => handleApprovalAction("approve")}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      disabled={selectedForm.status !== "issued"}
                    >
                      <Check className="h-4 w-4" />
                      Approve (Expire)
                    </button>
                    <button
                      onClick={() => handleApprovalAction("reject")}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                      disabled={selectedForm.status !== "issued"}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject (Return)
                    </button>
                    <button
                      onClick={handleReceived}
                      className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-2"
                      disabled={selectedForm.status !== "issued"}
                    >
                      <Check className="h-4 w-4" />
                      Mark as Returned
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reason Modal */}
          {showReasonModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-md w-full p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">
                    {reasonAction === "approve"
                      ? "Approval Reason"
                      : "Rejection Reason"}
                  </h3>
                  <button
                    onClick={() => setShowReasonModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="mb-4">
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
                <div className="flex gap-3">
                  <button
                    onClick={handleReasonSubmit}
                    className={`flex-1 text-white py-2 px-4 rounded-lg transition-colors ${
                      reasonAction === "approve"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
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
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Forms;
