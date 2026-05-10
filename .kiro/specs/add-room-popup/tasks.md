# Implementation Plan

- [ ] 1. Set up form validation schema and types



  - Create TypeScript interfaces for Room and NewRoom types
  - Install and configure Zod for form validation
  - Create form validation schema with all field rules
  - _Requirements: 2.1, 2.2_

- [ ] 2. Create AddRoomForm component with basic structure

  - Create new component file with React Hook Form integration
  - Implement form fields for room number, floor, type, beds, and rent
  - Add form field labels and basic styling using existing UI components
  - _Requirements: 2.1_

- [ ] 3. Implement form validation and error handling

  - Add real-time validation for all form fields
  - Implement custom validation for room number uniqueness
  - Add error message display using FormMessage components
  - Create form submission handler with validation
  - _Requirements: 2.2, 2.3_

- [ ] 4. Create AddRoomSheet component with Sheet integration

  - Create new component using Shadcn/UI Sheet components
  - Implement sheet open/close state management
  - Add SheetHeader with title and description
  - Add SheetFooter with Cancel and Save buttons
  - _Requirements: 1.1, 1.2, 4.1, 4.2, 4.3_

- [ ] 5. Integrate AddRoomForm into AddRoomSheet

  - Embed AddRoomForm component within SheetContent
  - Connect form submission to sheet close functionality
  - Handle form reset when sheet opens/closes
  - Pass existing rooms data for uniqueness validation
  - _Requirements: 2.1, 3.1_

- [ ] 6. Modify Rooms component to use AddRoomSheet

  - Add state management for sheet open/close
  - Update "Add Room" button to trigger sheet opening
  - Implement room addition logic to update rooms array
  - Add new room to existing rooms state on successful submission
  - _Requirements: 1.1, 3.1, 3.2_

- [ ] 7. Add success and error feedback

  - Install and configure toast notifications (Sonner)
  - Add success toast when room is added successfully
  - Add error toast for submission failures
  - Implement proper error handling for edge cases
  - _Requirements: 3.3, 3.4_

- [ ] 8. Implement keyboard navigation and accessibility

  - Add proper ARIA labels and descriptions
  - Ensure tab navigation works correctly through form fields
  - Add Escape key handler to close sheet
  - Test form submission with Enter key
  - _Requirements: 1.3, 4.4_

- [ ] 9. Add responsive design and mobile optimization

  - Test sheet behavior on different screen sizes
  - Ensure form fields are touch-friendly on mobile
  - Verify proper spacing and layout on small screens
  - Test overlay and sheet positioning on mobile devices
  - _Requirements: 4.5_

- [ ] 10. Create comprehensive unit tests
  - Write tests for form validation logic
  - Test AddRoomForm component behavior and validation
  - Test AddRoomSheet open/close functionality
  - Test integration between form submission and room addition
  - _Requirements: All requirements validation_
