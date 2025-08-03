import { useState, useEffect, useRef } from 'react';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { searchMembersForLoan } from '../api/memberApi';
import type { MemberSearchResult } from '../types';

interface MemberSearchProps {
  onMemberSelect: (member: MemberSearchResult | null) => void;
  disabled?: boolean;
}

export const MemberSearch = ({ onMemberSelect, disabled = false }: MemberSearchProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MemberSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchMembers = async () => {
      if (query.length < 2) {
        setResults([]);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const searchResults = await searchMembersForLoan(query);
        // Filter results based on query
        const filteredResults = searchResults.filter(member => 
          member.member_id.toLowerCase().includes(query.toLowerCase()) ||
          member.name.toLowerCase().includes(query.toLowerCase()) ||
          member.phone.includes(query)
        );
        setResults(filteredResults);
        setIsOpen(true);
      } catch (error: unknown) {
        console.error('Error searching members:', error);
        setResults([]);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('Failed to search members.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(searchMembers, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleMemberSelect = (member: MemberSearchResult) => {
    onMemberSelect(member);
    setQuery(member.member_id); // Show only the member ID
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    
    if (!value) {
      onMemberSelect(null);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Label htmlFor="memberSearch">Search Member (Enter Member ID, Name, or Phone)</Label>
      <Input
        id="memberSearch"
        value={query}
        onChange={handleInputChange}
        placeholder="Enter Member ID, Name, or Phone"
        disabled={disabled}
        onFocus={() => query.length >= 2 && setIsOpen(true)}
      />
      {error && (
        <div className="text-red-500 text-xs mt-1">{error}</div>
      )}
      {isOpen && (results.length > 0 || isLoading) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {isLoading ? (
            <div className="px-4 py-2 text-sm text-gray-500">Searching...</div>
          ) : (
            results.map((member) => (
              <div
                key={member.id}
                className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                onClick={() => handleMemberSelect(member)}
              >
                <div className="font-medium">{member.member_id} - {member.name}</div>
                <div className="text-gray-500">{member.phone}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}; 