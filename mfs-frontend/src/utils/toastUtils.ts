import { useToast } from '../components/ui/Toast';

// Common toast messages for consistent user experience
export const TOAST_MESSAGES = {
  // Success messages
  SUCCESS: {
    FORM_CREATED: "Form created successfully",
    FORM_DELETED: "Form deleted successfully",
    FORM_UPDATED: "Form updated successfully",
    GROUP_CREATED: "Group created successfully",
    GROUP_DELETED: "Group deleted successfully",
    GROUP_UPDATED: "Group updated successfully",
    MEMBER_ASSIGNED: "Member assigned to group successfully",
    LOAN_APPROVED: "Loan approved and disbursed successfully!",
    PROFILE_UPDATED: "Profile updated successfully",
    SETTINGS_SAVED: "Settings saved successfully",
  },
  
  // Error messages
  ERROR: {
    FETCH_FORMS: "Failed to fetch forms. Please try again.",
    SEARCH_FORMS: "Failed to search forms. Please try again.",
    CREATE_FORM: "Failed to create form. Please try again.",
    DELETE_FORM: "Failed to delete form. Please try again.",
    UPDATE_FORM: "Failed to update form. Please try again.",
    FETCH_GROUPS: "Failed to fetch groups. Please try again.",
    CREATE_GROUP: "Failed to create group. Please try again.",
    DELETE_GROUP: "Failed to delete group. Please try again.",
    UPDATE_GROUP: "Failed to update group. Please try again.",
    ASSIGN_MEMBER: "Failed to assign member to group. Please try again.",
    FETCH_MEMBERS: "Failed to fetch members. Please try again.",
    CREATE_MEMBER: "Failed to create member. Please try again.",
    UPDATE_MEMBER: "Failed to update member. Please try again.",
    DELETE_MEMBER: "Failed to delete member. Please try again.",
    NETWORK_ERROR: "Network error. Please check your connection and try again.",
    SERVER_ERROR: "Server error. Please try again later.",
    UNKNOWN_ERROR: "An unexpected error occurred. Please try again.",
  },
  
  // Validation messages
  VALIDATION: {
    REQUIRED_FIELDS: "Please fill in all required fields",
    INVALID_EMAIL: "Please enter a valid email address",
    INVALID_PHONE: "Please enter a valid phone number",
    INVALID_PRICE: "Please enter a valid price",
    INVALID_AMOUNT: "Please enter a valid amount",
    INVALID_DATE: "Please enter a valid date",
    GROUP_NAME_REQUIRED: "Please fill in the group name",
    RECEIVER_NAME_REQUIRED: "Please enter the name of the person who received the form",
    APPROVER_NAME_REQUIRED: "Please enter the approver name",
    FORM_STATUS_INVALID: "Only returned or expired forms can be approved or rejected",
    PASSWORD_TOO_WEAK: "Password does not meet security requirements",
    PASSWORDS_DONT_MATCH: "Passwords do not match",
  },
  
  // Warning messages
  WARNING: {
    SESSION_EXPIRING: "Your session will expire soon. Click to extend your session.",
    UNSAVED_CHANGES: "You have unsaved changes. Are you sure you want to leave?",
    DELETE_CONFIRMATION: "Are you sure you want to delete this item?",
    CANCEL_CONFIRMATION: "Are you sure you want to cancel? All data will be lost.",
  },
  
  // Info messages
  INFO: {
    LOADING: "Loading...",
    SAVING: "Saving...",
    PROCESSING: "Processing...",
    UPDATING: "Updating...",
  },
};

// Toast utility functions
export const useToastUtils = () => {
  const { toast } = useToast();
  
  const showSuccess = (message: string) => {
    toast({
      title: "Success",
      description: message,
      variant: "default",
    });
  };
  
  const showError = (message: string) => {
    toast({
      title: "Error",
      description: message,
      variant: "destructive",
    });
  };
  
  const showWarning = (message: string) => {
    toast({
      title: "Warning",
      description: message,
      variant: "destructive",
    });
  };
  
  const showInfo = (message: string) => {
    toast({
      title: "Info",
      description: message,
      variant: "default",
    });
  };
  
  const showValidationError = (message: string) => {
    toast({
      title: "Validation Error",
      description: message,
      variant: "destructive",
    });
  };
  
  // Common error handlers
  const handleApiError = (error: any, context: string = "operation") => {
    console.error(`API Error in ${context}:`, error);
    
    let message = TOAST_MESSAGES.ERROR.UNKNOWN_ERROR;
    
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          message = data?.message || TOAST_MESSAGES.ERROR.UNKNOWN_ERROR;
          break;
        case 401:
          message = "Your session has expired. Please log in again.";
          break;
        case 403:
          message = "You do not have permission to perform this action.";
          break;
        case 404:
          message = "The requested resource was not found.";
          break;
        case 422:
          message = data?.message || TOAST_MESSAGES.VALIDATION.REQUIRED_FIELDS;
          break;
        case 429:
          message = "Too many requests. Please wait a moment and try again.";
          break;
        case 500:
          message = TOAST_MESSAGES.ERROR.SERVER_ERROR;
          break;
        case 503:
          message = "Service temporarily unavailable. Please try again later.";
          break;
        default:
          message = data?.message || TOAST_MESSAGES.ERROR.UNKNOWN_ERROR;
      }
    } else if (error.request) {
      message = TOAST_MESSAGES.ERROR.NETWORK_ERROR;
    } else {
      message = error.message || TOAST_MESSAGES.ERROR.UNKNOWN_ERROR;
    }
    
    showError(message);
  };
  
  // Common success handlers
  const handleApiSuccess = (message: string) => {
    showSuccess(message);
  };
  
  // Validation helpers
  const showValidationErrors = (errors: string[]) => {
    errors.forEach(error => showValidationError(error));
  };
  
  return {
    toast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showValidationError,
    handleApiError,
    handleApiSuccess,
    showValidationErrors,
    TOAST_MESSAGES,
  };
};

// Export the messages for direct use
export { TOAST_MESSAGES as MESSAGES }; 