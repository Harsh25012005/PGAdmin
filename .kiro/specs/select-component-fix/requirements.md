# Requirements Document

## Introduction

The Properties page is currently experiencing a runtime error due to improper usage of Radix UI Select components. The error occurs because SelectItem components are being used with empty string values, which violates Radix UI's requirement that Select.Item components must have non-empty value props. This prevents the application from rendering properly and creates a poor user experience.

## Requirements

### Requirement 1

**User Story:** As a user viewing the Properties page, I want the filter dropdowns to work without throwing errors, so that I can successfully filter and view property listings.

#### Acceptance Criteria

1. WHEN the Properties page loads THEN the Select components SHALL render without throwing runtime errors
2. WHEN a user opens any filter dropdown THEN the "All" or default option SHALL be selectable and functional
3. WHEN a user selects the "All" option THEN the filter SHALL be cleared and show all properties
4. WHEN a user selects a specific filter value THEN only properties matching that criteria SHALL be displayed

### Requirement 2

**User Story:** As a developer maintaining the codebase, I want Select components to follow Radix UI best practices, so that the application is stable and maintainable.

#### Acceptance Criteria

1. WHEN implementing Select components THEN all SelectItem components SHALL have non-empty value props
2. WHEN handling "clear all" or "show all" functionality THEN the implementation SHALL use proper state management instead of empty string values
3. WHEN a Select component needs to show a placeholder state THEN it SHALL use the SelectValue placeholder prop appropriately
4. WHEN the component state represents "no filter selected" THEN it SHALL use undefined or null instead of empty strings

### Requirement 3

**User Story:** As a user interacting with property filters, I want the filter state to be clearly communicated, so that I understand what filters are currently applied.

#### Acceptance Criteria

1. WHEN no filter is selected THEN the Select component SHALL display the appropriate placeholder text
2. WHEN a filter is applied THEN the Select component SHALL display the selected value clearly
3. WHEN filters are cleared THEN all Select components SHALL return to their placeholder state
4. WHEN multiple filters are active THEN the filter count badge SHALL accurately reflect the number of active filters
