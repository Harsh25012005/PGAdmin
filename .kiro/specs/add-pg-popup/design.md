# Design Document

## Overview

The Add PG Popup feature will be implemented as a modal dialog component that integrates with the existing Dashboard. The solution leverages the existing shadcn/ui Dialog component, React Hook Form for form management, and Zod for validation. The popup will be triggered by the existing "Add New PG" button and will collect comprehensive PG property information through a well-structured form interface.

## Architecture

### Component Structure

```
Dashboard (existing)
├── AddPGDialog (new)
    ├── DialogTrigger (wraps existing "Add New PG" button)
    ├── DialogContent
        ├── DialogHeader (title and description)
        ├── AddPGForm (main form component)
        │   ├── BasicInfoSection
        │   ├── BuildingDetailsSection
        │   ├── AmenitiesSection
        │   └── ContactDetailsSection
        └── DialogFooter (action buttons)
```

### State Management

- **Form State**: Managed by React Hook Form with Zod schema validation
- **Dialog State**: Managed by Radix UI Dialog primitive (open/close)
- **Submission State**: Local loading state for save operation
- **Data Persistence**: Mock implementation initially, extensible for API integration

### Technology Stack

- **UI Framework**: Existing shadcn/ui components (Dialog, Form, Input, Select, Checkbox, Textarea)
- **Form Management**: React Hook Form with @hookform/resolvers
- **Validation**: Zod schema validation
- **Styling**: Tailwind CSS (consistent with existing design system)
- **Icons**: Lucide React (already available)

## Components and Interfaces

### 1. AddPGDialog Component

**Purpose**: Main container component that wraps the dialog functionality

**Props Interface**:

```typescript
interface AddPGDialogProps {
  onPGAdded?: (pgData: PGFormData) => void;
}
```

**Responsibilities**:

- Manage dialog open/close state
- Handle form submission and success/error states
- Integrate with existing Dashboard button
- Show success/error notifications

### 2. AddPGForm Component

**Purpose**: Core form component containing all input fields and validation

**Props Interface**:

```typescript
interface AddPGFormProps {
  onSubmit: (data: PGFormData) => Promise<void>;
  isSubmitting: boolean;
}
```

**Form Sections**:

- Basic Information (name, address, city, state, pincode)
- Building Details (floors, rooms, property type, area)
- Amenities & Facilities (checkboxes, furnishing status)
- Contact & Management (manager details, contact info, rent range)

### 3. Form Data Interface

```typescript
interface PGFormData {
  // Basic Information
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;

  // Building Details
  totalFloors: number;
  totalRooms: number;
  propertyType: "boys" | "girls" | "coed";
  builtUpArea?: number;

  // Amenities
  amenities: string[];
  additionalAmenities?: string;
  furnishingStatus: "fully-furnished" | "semi-furnished" | "unfurnished";

  // Contact Details
  managerName: string;
  contactPhone: string;
  email: string;
  monthlyRentRange?: string;
}
```

## Data Models

### PG Property Schema (Zod Validation)

```typescript
const pgFormSchema = z.object({
  name: z.string().min(1, "PG name is required").max(100),
  address: z.string().min(1, "Address is required").max(200),
  city: z.string().min(1, "City is required").max(50),
  state: z.string().min(1, "State is required").max(50),
  pincode: z.string().regex(/^\d{6}$/, "PIN code must be 6 digits"),

  totalFloors: z.number().min(1, "Must have at least 1 floor").max(50),
  totalRooms: z.number().min(1, "Must have at least 1 room").max(500),
  propertyType: z.enum(["boys", "girls", "coed"]),
  builtUpArea: z.number().positive().optional(),

  amenities: z.array(z.string()),
  additionalAmenities: z.string().max(500).optional(),
  furnishingStatus: z.enum([
    "fully-furnished",
    "semi-furnished",
    "unfurnished",
  ]),

  managerName: z.string().min(1, "Manager name is required").max(100),
  contactPhone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  email: z.string().email("Invalid email format"),
  monthlyRentRange: z.string().max(50).optional(),
});
```

### Amenities Configuration

```typescript
const AVAILABLE_AMENITIES = [
  { id: "wifi", label: "WiFi" },
  { id: "ac", label: "Air Conditioning" },
  { id: "parking", label: "Parking" },
  { id: "laundry", label: "Laundry" },
  { id: "kitchen", label: "Kitchen" },
  { id: "security", label: "24/7 Security" },
  { id: "power-backup", label: "Power Backup" },
  { id: "gym", label: "Gym" },
  { id: "common-area", label: "Common Area" },
];
```

## Error Handling

### Validation Errors

- **Field-level validation**: Real-time validation using Zod schema
- **Form-level validation**: Comprehensive validation before submission
- **Error display**: Inline error messages below each field using FormMessage component
- **Error styling**: Red border and text for invalid fields

### Submission Errors

- **Network errors**: Display toast notification for connection issues
- **Server errors**: Show specific error messages in dialog
- **Validation errors**: Highlight problematic fields and show error summary
- **Retry mechanism**: Allow users to retry failed submissions

### User Experience

- **Loading states**: Disable form and show loading spinner during submission
- **Success feedback**: Toast notification and dialog closure on successful save
- **Data persistence**: Form data retained if submission fails
- **Keyboard navigation**: Full keyboard accessibility support

## Testing Strategy

### Unit Tests

- **Form validation**: Test all Zod schema validation rules
- **Component rendering**: Test all form sections render correctly
- **User interactions**: Test form input changes and submissions
- **Error handling**: Test error states and error message display

### Integration Tests

- **Dialog interaction**: Test dialog open/close functionality
- **Form submission**: Test complete form submission flow
- **Dashboard integration**: Test integration with existing Dashboard component
- **Data flow**: Test data passing between components

### User Acceptance Tests

- **Form completion**: Test users can complete entire form successfully
- **Validation feedback**: Test users receive clear validation messages
- **Success flow**: Test successful PG creation and dashboard update
- **Error recovery**: Test users can recover from errors and retry

### Accessibility Tests

- **Keyboard navigation**: Test full keyboard accessibility
- **Screen reader**: Test screen reader compatibility
- **Focus management**: Test proper focus handling in dialog
- **ARIA labels**: Test proper ARIA labeling for form elements

## Implementation Notes

### Dialog Integration

- Wrap existing "Add New PG" button with DialogTrigger
- Use max-width of 600px for optimal form layout
- Implement proper focus management when dialog opens/closes
- Add scroll support for smaller screens

### Form Layout

- Use CSS Grid for responsive form layout
- Group related fields in visual sections
- Implement proper spacing and typography
- Add visual separators between sections

### Performance Considerations

- Lazy load dialog content to reduce initial bundle size
- Debounce validation to avoid excessive re-renders
- Optimize form re-renders using React Hook Form's optimization features
- Use React.memo for form sections to prevent unnecessary re-renders

### Future Extensibility

- Design form schema to be easily extendable
- Implement plugin architecture for additional form sections
- Support for file uploads (property images)
- Integration with mapping services for location validation
