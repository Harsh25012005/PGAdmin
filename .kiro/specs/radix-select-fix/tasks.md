# Implementation Plan

- [ ] 1. Fix clearFilters function to use null values




  - Update clearFilters function in Properties.tsx to set filter values to null instead of empty strings
  - Ensure propertyType, occupancyRange, and revenueRange are set to null when clearing
  - _Requirements: 1.2, 2.4_

- [ ] 2. Update Property Type Select component values

  - Replace empty string value in "All types" SelectItem with "all"
  - Update onValueChange handler to convert "all" to null in filter state
  - Update Select value prop to convert null to "all" for display


  - _Requirements: 1.1, 2.1, 3.2_

- [ ] 3. Update Occupancy Range Select component values

  - Replace empty string value in "All ranges" SelectItem with "all"
  - Update onValueChange handler to convert "all" to null in filter state
  - Update Select value prop to convert null to "all" for display
  - _Requirements: 1.1, 2.2, 3.2_

- [ ] 4. Update Revenue Range Select component values

  - Replace empty string value in "All ranges" SelectItem with "all"
  - Update onValueChange handler to convert "all" to null in filter state
  - Update Select value prop to convert null to "all" for display
  - _Requirements: 1.1, 2.3, 3.2_

- [ ] 5. Update filtering logic to handle null and "all" values

  - Modify matchesPropertyType condition to handle null values correctly
  - Modify matchesOccupancy condition to handle null values correctly
  - Modify matchesRevenue condition to handle null values correctly
  - Ensure filtering treats null values as "show all" conditions
  - _Requirements: 2.4, 3.3_

- [ ] 6. Test the fix and verify error resolution
  - Create simple test to verify Properties page loads without Radix UI errors
  - Test that all Select components work correctly with new value handling
  - Test that filter clearing and selection works as expected
  - Verify that filter badge count updates correctly with new logic
  - _Requirements: 1.1, 1.2, 1.3_
