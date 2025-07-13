import { useState } from "react";
import { Input } from "../ui/Input";
import { fetchMembers } from "../api/memberApi";
import React from "react"; // Added missing import

interface Member {
  member_id: string;
  name: string;
  phone: string;
}

interface MemberAutocompleteProps {
  onSelect: (member: Member | null) => void;
  disabled?: boolean;
  placeholder?: string;
  selectedMember?: Member | null;
}

export default function MemberAutocomplete({
  onSelect,
  disabled = false,
  placeholder = "Search member by ID or Name (min 6 characters)",
  selectedMember = null,
}: MemberAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Member[]>([]);
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length >= 6) {
      setIsLoading(true);
      try {
        const members = await fetchMembers(value);
        setResults(members);
        setShow(true);
      } catch (error) {
        console.error("Error fetching members:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    } else {
      setShow(false);
      setResults([]);
    }
  };

  const handleSelect = (member: Member) => {
    onSelect(member);
    setQuery(member.member_id); // Show only the member ID in the search field
    setShow(false);
  };

  const handleClear = () => {
    setQuery("");
    onSelect(null);
    setShow(false);
  };

  // Update query when selectedMember changes
  React.useEffect(() => {
    if (selectedMember) {
      setQuery(selectedMember.member_id);
    } else {
      setQuery("");
    }
  }, [selectedMember]);

  return (
    <div className="relative">
      <div className="relative">
        <Input
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          className="pr-8"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        )}
      </div>

      {show && (
        <ul className="absolute z-10 bg-white border border-gray-200 rounded-md shadow-lg w-full max-h-40 overflow-y-auto">
          {isLoading ? (
            <li className="p-2 text-gray-500">Loading...</li>
          ) : results.length > 0 ? (
            results.map((member) => (
              <li
                key={member.member_id}
                className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                onClick={() => handleSelect(member)}
              >
                <div className="font-medium">{member.name}</div>
                <div className="text-sm text-gray-600">
                  ID: {member.member_id} • {member.phone}
                </div>
              </li>
            ))
          ) : (
            <li className="p-2 text-gray-500">No members found</li>
          )}
        </ul>
      )}
      
      {query.length > 0 && query.length < 6 && (
        <div className="absolute z-10 bg-blue-50 border border-blue-200 rounded-md p-2 mt-1 text-sm text-blue-700">
          Type at least 6 characters to search for members
        </div>
      )}
    </div>
  );
}
