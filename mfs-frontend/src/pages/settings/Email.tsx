import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Mail, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "../../components/ui/Toast";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface EmailChangeData {
  currentEmail: string;
  newEmail: string;
  confirmEmail: string;
}

const Email: React.FC = () => {
  const { toast } = useToast();
  const userRole = getUserRole() || "admin";
  const user = getUser() ? JSON.parse(getUser()!) : null;
  
  const [currentEmail, setCurrentEmail] = useState("");
  const [formData, setFormData] = useState<EmailChangeData>({
    currentEmail: "",
    newEmail: "",
    confirmEmail: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCurrentEmail();
  }, []);

  const fetchCurrentEmail = async () => {
    setLoading(true);
    try {
      const token = getToken();
      const response = await fetch('/api/reports/user-profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setCurrentEmail(data.user.email);
      setFormData(prev => ({ ...prev, currentEmail: data.user.email }));
    } catch (error) {
      console.error("Error fetching current email:", error);
      toast({
        title: "Error",
        description: "Failed to load current email",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.newEmail) {
      newErrors.newEmail = "New email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.newEmail)) {
      newErrors.newEmail = "Please enter a valid email address";
    } else if (formData.newEmail === currentEmail) {
      newErrors.newEmail = "New email must be different from current email";
    }

    if (!formData.confirmEmail) {
      newErrors.confirmEmail = "Please confirm your new email";
    } else if (formData.newEmail !== formData.confirmEmail) {
      newErrors.confirmEmail = "Email addresses do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      const token = getToken();
      const response = await fetch('/api/reports/change-email', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ newEmail: formData.newEmail })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
             toast({
         title: "Success",
         description: "Email address changed successfully!"
       });
      setFormData({
        currentEmail: formData.newEmail,
        newEmail: "",
        confirmEmail: "",
      });
      setCurrentEmail(formData.newEmail);
      
      // Reset success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error("Error changing email:", error);
      toast({
        title: "Error",
        description: "Failed to change email. Please try again.",
        variant: "destructive"
      });
      setErrors({ submit: "Failed to change email. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData({
      currentEmail,
      newEmail: "",
      confirmEmail: "",
    });
    setErrors({});
    setSuccess(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Settings</h1>
          <p className="text-gray-600">Change your email address</p>
        </div>
        <Mail className="h-8 w-8 text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Email Change Form */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Change Email Address</h2>

            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  <p className="text-sm text-green-800">
                    Email address changed successfully! A verification email has been sent to your new address.
                  </p>
                </div>
              </div>
            )}

            {errors.submit && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-800">{errors.submit}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="currentEmail">Current Email Address</Label>
                <Input
                  id="currentEmail"
                  type="email"
                  value={currentEmail}
                  disabled
                  className="mt-1 bg-gray-50"
                />
                <p className="mt-1 text-xs text-gray-500">This is your current email address</p>
              </div>

              <div>
                <Label htmlFor="newEmail">New Email Address</Label>
                <Input
                  id="newEmail"
                  type="email"
                  value={formData.newEmail}
                  onChange={(e) => {
                    setFormData({ ...formData, newEmail: e.target.value });
                    if (errors.newEmail) {
                      setErrors({ ...errors, newEmail: "" });
                    }
                  }}
                  className={`mt-1 ${errors.newEmail ? 'border-red-300' : ''}`}
                  placeholder="Enter your new email address"
                />
                {errors.newEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.newEmail}</p>
                )}
              </div>

              <div>
                <Label htmlFor="confirmEmail">Confirm New Email Address</Label>
                <Input
                  id="confirmEmail"
                  type="email"
                  value={formData.confirmEmail}
                  onChange={(e) => {
                    setFormData({ ...formData, confirmEmail: e.target.value });
                    if (errors.confirmEmail) {
                      setErrors({ ...errors, confirmEmail: "" });
                    }
                  }}
                  className={`mt-1 ${errors.confirmEmail ? 'border-red-300' : ''}`}
                  placeholder="Confirm your new email address"
                />
                {errors.confirmEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmEmail}</p>
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1"
                >
                  {saving ? "Changing Email..." : "Change Email"}
                </Button>
                <Button
                  type="button"
                  onClick={handleReset}
                  variant="outline"
                  className="flex-1"
                >
                  Reset
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Information Panel */}
        <div>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Important Information</h2>
            
            <div className="space-y-4 text-sm text-gray-600">
              <div className="flex items-start">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                <p>You will need to verify your new email address before the change takes effect.</p>
              </div>
              
              <div className="flex items-start">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                <p>Your current email will remain active until verification is complete.</p>
              </div>
              
              <div className="flex items-start">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                <p>Check your spam folder if you don't receive the verification email.</p>
              </div>
              
              <div className="flex items-start">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                <p>You may need to log in again after changing your email address.</p>
              </div>
            </div>
          </Card>

          {/* Security Notice */}
          <Card className="p-6 mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Security Notice</h2>
            
            <div className="space-y-3 text-sm text-gray-600">
              <p>
                Changing your email address is a security-sensitive action. Make sure you:
              </p>
              
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Have access to the new email address</li>
                <li>Are using a secure, private device</li>
                <li>Have completed any pending transactions</li>
                <li>Have saved any important information</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Email; 