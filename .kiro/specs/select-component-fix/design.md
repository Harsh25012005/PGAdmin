# Design Document

## Overview

The current implementation of Select components in the Properties page violates Radix UI's constraints by using empty string values for SelectItem components. This causes runtime errors and prevents the application from functioning properly. The solution involves refactoring the filter state management to use proper null/undefined values for "no selection" states and ensuring all SelectItem components have valid non-empty values.

## Architecture

The fix will involve three main architectural changes:

1. **State Management Refactoring**: Update the filter state structure to use `null` or `undefined` instead of empty strings for unselected states
2. **Select Component Usage**: Modify all Select components to use proper value handling that complies with Radix UI requirements
3. **Filter Logic Updates**: Adjust the filtering logic to work with the new state structure

## Components and Interfaces

### Filter State Interface

```typescript
interface FilterState {
  propertyType: string | null;
  occupancyRange: string | null;
  revenueRange: string | null;
  amenities: string[];
}
```

### Select Component Pattern

Each Select component will follow this pattern:

- Use `null` for unselected state instead of empty string
- Handle `onValueChange` to convert "all" selections back to `null`
- Use proper placeholder text in SelectValue
- Ensure all SelectItem components have non-empty values

## Data Models

### Current Problematic Pattern

```typescript
// PROBLEMATIC - causes Radix UI error
<SelectItem value="">All types</SelectItem>
```

### Fixed Pattern

```typescript
// CORRECT - uses special value and proper handling
<SelectItem value="all">All types</SelectItem>
```

### State Handling

```typescript
// Convert "all" selections to null in state
onValueChange={(value) =>
  setFilters(prev => ({
    ...prev,
    propertyType: value === "all" ? null : value
  }))
}

// Convert null state to "all" for Select display
value={filters.propertyType || "all"}
```

## Error Handling

### Current Error

- **Error**: `A <Select.Item /> must have a value prop that is not an empty string`
- **Cause**: SelectItem components with `value=""`
- **Impact**: Application crashes on Properties page load

### Solution Approach

1. **Validation**: Ensure no SelectItem has empty string value
2. **State Conversion**: Convert between display values ("all") and state values (null)
3. **Fallback Handling**: Provide proper default states for all filters

## Testing Strategy

### Unit Tests

1. **State Management Tests**

   - Test filter state initialization with null values
   - Test state updates when selecting "all" options
   - Test state updates when selecting specific filter values

2. **Component Rendering Tests**

   - Test Select components render without errors
   - Test placeholder text displays correctly when no filter selected
   - Test selected values display correctly

3. **Filter Logic Tests**
   - Test filtering works correctly with null filter values
   - Test filtering works correctly with specific filter values
   - Test combined filter scenarios

### Integration Tests

1. **User Interaction Tests**
   - Test opening filter dropdowns doesn't cause errors
   - Test selecting "All" options clears filters properly
   - Test selecting specific values applies filters correctly
   - Test clearing all filters resets to proper state

### Error Prevention Tests

1. **Radix UI Compliance Tests**
   - Test no SelectItem components have empty string values
   - Test all Select components have proper value handling
   - Test Select components work with controlled state

## Implementation Details

### Properties Component Changes

1. **State Initialization**: Change initial filter state to use null values
2. **Select Value Handling**: Update all Select components to use "all" as display value for null state
3. **Filter Logic**: Update filtering logic to handle null values properly
4. **Clear Filters**: Update clear filters function to set null values

### Specific Select Components to Fix

1. **Property Type Filter**: Replace `value=""` with `value="all"`
2. **Occupancy Range Filter**: Replace `value=""` with `value="all"`
3. **Revenue Range Filter**: Replace `value=""` with `value="all"`

### State Management Pattern

```typescript
// Initialize with null values
const [filters, setFilters] = useState({
  propertyType: null,
  occupancyRange: null,
  revenueRange: null,
  amenities: [],
});

// Handle value changes with conversion
const handlePropertyTypeChange = (value: string) => {
  setFilters((prev) => ({
    ...prev,
    propertyType: value === "all" ? null : value,
  }));
};

// Display value with conversion
const displayValue = filters.propertyType || "all";
```

This design ensures compliance with Radix UI requirements while maintaining the existing user experience and functionality.
