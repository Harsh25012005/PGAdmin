# Design Document

## Overview

This design addresses the Radix UI Select error by implementing proper value handling throughout the Properties page filter system. The core issue is that Radix UI Select components cannot accept empty strings as values for SelectItem components, and the current implementation uses empty strings for "clear" states. The solution involves using designated non-empty values for "all/clear" options and updating the filtering logic to handle these values appropriately.

## Architecture

The fix involves three main components:

1. **Filter State Management**: Update the filter state structure to use null for cleared states
2. **Select Component Values**: Replace empty string values with designated "all" values
3. **Filter Logic**: Update filtering logic to handle both null and "all" values correctly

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

### Select Value Mapping

- **Property Type**: "all" → null (internal state)
- **Occupancy Range**: "all" → null (internal state)
- **Revenue Range**: "all" → null (internal state)

### Updated Select Components

Each Select component will:

- Use "all" as the value for the "clear/show all" option
- Handle value changes by converting "all" to null in internal state
- Display current filter state by converting null to "all" for the Select value

## Data Models

### Filter Value Constants

```typescript
const FILTER_ALL_VALUE = "all";
const FILTER_VALUES = {
  propertyType: {
    all: FILTER_ALL_VALUE,
    boysOnly: "Boys Only",
    girlsOnly: "Girls Only",
    mixed: "Mixed",
  },
  occupancyRange: {
    all: FILTER_ALL_VALUE,
    high: "high",
    medium: "medium",
    low: "low",
  },
  revenueRange: {
    all: FILTER_ALL_VALUE,
    high: "high",
    medium: "medium",
    low: "low",
  },
};
```

### Filter Logic Updates

The filtering logic will be updated to:

1. Check if filter value is null or equals FILTER_ALL_VALUE
2. If either condition is true, skip that filter (show all)
3. Otherwise, apply the specific filter condition

## Error Handling

### Select Component Error Prevention

- All SelectItem components will have non-empty string values
- Value prop validation will prevent empty strings from being passed
- Default values will be set to FILTER_ALL_VALUE when filters are cleared

### State Consistency

- Filter state will maintain consistency between internal null values and Select component "all" values
- Value conversion functions will handle the mapping between display values and internal state

## Testing Strategy

### Unit Tests

1. **Filter State Management**

   - Test clearFilters function sets all values to null
   - Test individual filter clearing sets specific values to null
   - Test filter state initialization

2. **Select Component Values**

   - Test all SelectItem components have non-empty values
   - Test value conversion between "all" and null
   - Test Select component displays correct placeholder when value is null

3. **Filter Logic**
   - Test filtering works correctly with null values
   - Test filtering works correctly with "all" values
   - Test filtering works correctly with specific filter values
   - Test combined filter scenarios

### Integration Tests

1. **Properties Page Loading**

   - Test page loads without Radix UI errors
   - Test all Select components render correctly
   - Test filter popover opens and closes without errors

2. **Filter Interactions**
   - Test clearing all filters resets to show all properties
   - Test individual filter clearing works correctly
   - Test applying specific filters works correctly
   - Test filter badge count updates correctly

### Error Scenarios

1. **Invalid Values**

   - Test handling of undefined filter values
   - Test handling of unexpected filter values
   - Test graceful degradation when filter logic fails

2. **Component Errors**
   - Test Select components handle null values gracefully
   - Test Select components prevent empty string values
   - Test error boundaries catch any remaining Select errors
