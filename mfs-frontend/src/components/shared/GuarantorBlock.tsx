import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { X } from "lucide-react";

interface Guarantor {
  name: string;
  address: string;
  phone: string;
}

interface GuarantorBlockProps {
  value: Guarantor;
  onChange: (guarantor: Guarantor) => void;
  onRemove?: () => void;
  index: number;
  disabled?: boolean;
}

export default function GuarantorBlock({ 
  value, 
  onChange, 
  onRemove, 
  index, 
  disabled = false 
}: GuarantorBlockProps) {
  return (
    <div className="p-4 border border-gray-200 rounded-lg mb-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-gray-700">Guarantor {index + 1}</h4>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            disabled={disabled}
            className="text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name *
          </label>
          <Input
            placeholder="Guarantor Name"
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            disabled={disabled}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address *
          </label>
          <Input
            placeholder="Address"
            value={value.address}
            onChange={(e) => onChange({ ...value, address: e.target.value })}
            disabled={disabled}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone *
          </label>
          <Input
            placeholder="Phone Number"
            value={value.phone}
            onChange={(e) => onChange({ ...value, phone: e.target.value })}
            disabled={disabled}
            required
          />
        </div>
      </div>
    </div>
  );
} 