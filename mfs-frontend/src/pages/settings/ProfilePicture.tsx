import React, { useState, useRef } from "react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Camera, Upload, Trash2, User, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "../../components/ui/Toast";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface ProfilePictureData {
  currentPicture: string | null;
  previewUrl: string | null;
  file: File | null;
}

const ProfilePicture: React.FC = () => {
  const { toast } = useToast();
  const userRole = getUserRole() || "admin";
  const user = getUser() ? JSON.parse(getUser()!) : null;
  
  const [profileData, setProfileData] = useState<ProfilePictureData>({
    currentPicture: null,
    previewUrl: null,
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }

    setError("");
    const previewUrl = URL.createObjectURL(file);
    setProfileData({
      ...profileData,
      file,
      previewUrl,
    });
  };

  const handleUpload = async () => {
    if (!profileData.file) {
      setError("Please select a file to upload");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // TODO: Replace with actual API call
      // const formData = new FormData();
      // formData.append('profilePicture', profileData.file);
      // const response = await fetch('/api/user/profile-picture', {
      //   method: 'POST',
      //   body: formData
      // });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSuccess(true);
      setProfileData({
        currentPicture: profileData.previewUrl,
        previewUrl: null,
        file: null,
      });
      
      // Reset success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      setError("Failed to upload profile picture. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setProfileData({
      currentPicture: null,
      previewUrl: null,
      file: null,
    });
    setError("");
    setSuccess(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCancel = () => {
    setProfileData({
      ...profileData,
      previewUrl: null,
      file: null,
    });
    setError("");
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile Picture</h1>
            <p className="text-gray-600">Upload and manage your profile picture</p>
          </div>
          <Camera className="h-8 w-8 text-blue-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture Upload */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Upload Profile Picture</h2>

              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                    <p className="text-sm text-green-800">
                      Profile picture uploaded successfully!
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              )}

              {/* Current Profile Picture */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Current Profile Picture</h3>
                <div className="flex items-center space-x-4">
                  <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {profileData.currentPicture ? (
                      <img
                        src={profileData.currentPicture}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-12 w-12 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      {profileData.currentPicture ? "Current profile picture" : "No profile picture set"}
                    </p>
                    {profileData.currentPicture && (
                      <Button
                        onClick={handleRemove}
                        variant="outline"
                        size="sm"
                        className="mt-2"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* File Upload */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Upload New Picture</h3>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {profileData.previewUrl ? (
                    <div className="space-y-4">
                      <div className="w-32 h-32 mx-auto rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                        <img
                          src={profileData.previewUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm text-gray-600">
                        {profileData.file?.name}
                      </p>
                      <div className="flex justify-center space-x-3">
                        <Button
                          onClick={handleUpload}
                          disabled={uploading}
                          size="sm"
                        >
                          {uploading ? "Uploading..." : "Upload Picture"}
                        </Button>
                        <Button
                          onClick={handleCancel}
                          variant="outline"
                          size="sm"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-sm text-gray-600">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          PNG, JPG, GIF up to 5MB
                        </p>
                      </div>
                      <Button
                        onClick={openFileDialog}
                        variant="outline"
                      >
                        Choose File
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Information Panel */}
          <div>
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Guidelines</h2>
              
              <div className="space-y-4 text-sm text-gray-600">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Use a clear, high-quality image</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Square images work best (1:1 ratio)</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Maximum file size: 5MB</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Supported formats: PNG, JPG, GIF</p>
                </div>
              </div>
            </Card>

            {/* Tips */}
            <Card className="p-6 mt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Tips for a Great Profile Picture</h2>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Use a professional headshot or clear portrait</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Ensure good lighting and clear background</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Make sure your face is clearly visible</p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p>Avoid group photos or busy backgrounds</p>
                </div>
              </div>
            </Card>

            {/* Privacy Notice */}
            <Card className="p-6 mt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Privacy Notice</h2>
              
              <div className="space-y-3 text-sm text-gray-600">
                <p>
                  Your profile picture will be visible to:
                </p>
                
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Other users in your organization</li>
                  <li>System administrators</li>
                  <li>Anyone with access to your account</li>
                </ul>
                
                <p className="mt-3">
                  Please ensure your profile picture is appropriate for a professional environment.
                </p>
              </div>
            </Card>
          </div>
        </div>
              </div>
    );
};

export default ProfilePicture; 