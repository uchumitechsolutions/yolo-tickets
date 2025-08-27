import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Calendar, Filter, X } from "lucide-react";
import { useLocation } from "wouter";

interface SearchFiltersProps {
  onSearch?: (filters: SearchFilters) => void;
  compact?: boolean;
}

export interface SearchFilters {
  search: string;
  category: string;
  location: string;
  startDate: string;
  endDate: string;
}

export default function SearchFilters({ onSearch, compact = false }: SearchFiltersProps) {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<SearchFilters>({
    search: "",
    category: "",
    location: "",
    startDate: "",
    endDate: "",
  });

  const categories = [
    "Music",
    "Tech",
    "Arts",
    "Food",
    "Sports",
    "Business",
    "Comedy",
    "Education",
    "Health",
    "Fashion",
  ];

  const cities = [
    "Nairobi",
    "Mombasa",
    "Kisumu",
    "Nakuru",
    "Eldoret",
    "Thika",
    "Malindi",
    "Kitale",
    "Garissa",
    "Nyeri",
  ];

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch(filters);
    } else {
      // Navigate to events page with filters as query params
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      const queryString = params.toString();
      setLocation(`/events${queryString ? `?${queryString}` : ''}`);
    }
  };

  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      search: "",
      category: "",
      location: "",
      startDate: "",
      endDate: "",
    };
    setFilters(clearedFilters);
    if (onSearch) {
      onSearch(clearedFilters);
    }
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== "");

  if (compact) {
    return (
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search events..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
          <Button onClick={handleSearch} className="md:w-auto" data-testid="button-search">
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
            <SelectTrigger className="w-40" data-testid="select-category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category} value={category.toLowerCase()}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.location} onValueChange={(value) => handleFilterChange('location', value)}>
            <SelectTrigger className="w-40" data-testid="select-location">
              <MapPin className="w-4 h-4 mr-2" />
              <SelectValue placeholder="City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Cities</SelectItem>
              {cities.map(city => (
                <SelectItem key={city} value={city.toLowerCase()}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="w-40"
            data-testid="input-start-date"
          />

          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search events..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>

        <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
          <SelectTrigger data-testid="select-category">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category.toLowerCase()}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.location} onValueChange={(value) => handleFilterChange('location', value)}>
          <SelectTrigger data-testid="select-location">
            <MapPin className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Cities</SelectItem>
            {cities.map(city => (
              <SelectItem key={city} value={city.toLowerCase()}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={handleSearch} data-testid="button-search">
          <Search className="w-4 h-4 mr-2" />
          Search Events
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Date Range:</span>
        </div>
        <div className="flex space-x-2">
          <Input
            type="date"
            placeholder="Start Date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="w-40"
            data-testid="input-start-date"
          />
          <Input
            type="date"
            placeholder="End Date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            className="w-40"
            data-testid="input-end-date"
          />
        </div>
        
        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
            <X className="w-4 h-4 mr-2" />
            Clear Filters
          </Button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge variant="secondary" data-testid="badge-filter-search">
              Search: {filters.search}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleFilterChange('search', '')}
              />
            </Badge>
          )}
          {filters.category && (
            <Badge variant="secondary" data-testid="badge-filter-category">
              Category: {filters.category}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleFilterChange('category', '')}
              />
            </Badge>
          )}
          {filters.location && (
            <Badge variant="secondary" data-testid="badge-filter-location">
              Location: {filters.location}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleFilterChange('location', '')}
              />
            </Badge>
          )}
          {filters.startDate && (
            <Badge variant="secondary" data-testid="badge-filter-start-date">
              From: {filters.startDate}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleFilterChange('startDate', '')}
              />
            </Badge>
          )}
          {filters.endDate && (
            <Badge variant="secondary" data-testid="badge-filter-end-date">
              To: {filters.endDate}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleFilterChange('endDate', '')}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
