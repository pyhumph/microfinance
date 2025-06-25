import React, { useState } from "react";
import Layout from "../components/common/Layout";
import { Save, ArrowLeft } from "lucide-react";

const RegisterMember = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [formData, setFormData] = useState({
    groupNumber: "",
    groupName: "",
    memberName: "",
    phone: "",
    address: "",
    dateRegistered: new Date().toISOString().split("T")[0],
    personalDetails: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Registering member:", formData);
    // Here you would typically save to backend
    alert("Member registered successfully!");
    setFormData({
      groupNumber: "",
      groupName: "",
      memberName: "",
      phone: "",
      address: "",
      dateRegistered: new Date().toISOString().split("T")[0],
      personalDetails: "",
    });
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Layout userRole={userRole}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-gray-900">Register New Member</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Register New Member
          </h1>
          <p className="text-gray-600">
            Add a new member or group to the microfinance system.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="groupNumber"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Group Number
                </label>
                <input
                  type="text"
                  id="groupNumber"
                  name="groupNumber"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.groupNumber}
                  onChange={handleChange}
                  placeholder="e.g., GRP001"
                />
              </div>

              <div>
                <label
                  htmlFor="groupName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Group Name
                </label>
                <input
                  type="text"
                  id="groupName"
                  name="groupName"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.groupName}
                  onChange={handleChange}
                  placeholder="e.g., Sunrise Group"
                />
              </div>

              <div>
                <label
                  htmlFor="memberName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Member Name
                </label>
                <input
                  type="text"
                  id="memberName"
                  name="memberName"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.memberName}
                  onChange={handleChange}
                  placeholder="Full name of the member"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1234567890"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Address
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Complete address"
                />
              </div>

              <div>
                <label
                  htmlFor="dateRegistered"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Date Registered
                </label>
                <input
                  type="date"
                  id="dateRegistered"
                  name="dateRegistered"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.dateRegistered}
                  onChange={handleChange}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="personalDetails"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Personal Details
                </label>
                <textarea
                  id="personalDetails"
                  name="personalDetails"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.personalDetails}
                  onChange={handleChange}
                  placeholder="Additional personal information..."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Save className="h-4 w-4 mr-2" />
                Register Member
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default RegisterMember;
