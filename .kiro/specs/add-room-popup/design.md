# Design Document

## Overview

The Add Room Side Popup feature will implement a slide-out panel that appears from the right side of the screen when users click the "Add Room" button. The design leverages the existing Shadcn/UI Sheet component to create a consistent and accessible user experience. The popup will contain a form with validation for adding new rooms to the PG management system.

## Architecture

### Component Structure

```
Rooms Component (Modified)
├── Existing room list and stats
├── Add Room Button (trigger)
└── AddRoomSheet Component (new)
    ├── Sheet (Shadcn/UI)
    ├── SheetContent
    │   ├── SheetHeader (title + description)
    │   ├── AddRoomForm (new component)
    │   └── SheetFooter (action buttons)
    └── Form validation logic
```

### State Management

- **Sheet Open State**: Boolean state to control sheet visibility
- **Form State**: React Hook Form for form data and validation
- **Rooms State**: Existing rooms array will be modified to include new rooms
- **Loading State**: Boolean for form submission status
- **Error State**: String for displaying error messages

### Data Flow

1. User clicks "Add Room" button → Opens sheet
2. User fills form → Form validation occurs in real-time
3. User submits → Form validation + room number uniqueness check
4. Success → Add room to list, close sheet, show toast
5. Error → Display error message, keep sheet open

## Components and Interfaces

### 1. AddRoomSheet Component

**Purpose**: Main container for the side popup functionality

**Props**:

```typescript
interface AddRoomSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAddRoom: (room: NewRoom) => void;
  existingRooms: Room[];
}
```

**Key Features**:

- Uses Shadcn/UI Sheet component with `side="right"`
- Handles sheet open/close state
- Contains form and manages form submission
- Provides consistent styling with existing UI

### 2. AddRoomForm Component

**Purpose**: Form component with validation for room data input

**Form Fields**:

```typescript
interface RoomFormData {
  number: string; // Required, unique
  floor: number; // Required, positive integer
  type: "AC" | "Non-AC"; // Required, dropdown
  beds: number; // Required, positive integer (1-10)
  rent: number; // Required, positive number
}
```

**Validation Rules**:

- Room number: Required, must be unique across existing rooms
- Floor: Required, positive integer (1-50)
- Type: Required, must be either 'AC' or 'Non-AC'
- Beds: Required, positive integer between 1-10
- Rent: Required, positive number

### 3. Room Interface (Extended)

```typescript
interface Room {
  id: number;
  floor: number;
  number: string;
  type: "AC" | "Non-AC";
  beds: number;
  occupied: number;
  rent: number;
}

interface NewRoom {
  floor: number;
  number: string;
  type: "AC" | "Non-AC";
  beds: number;
  rent: number;
}
```

## Data Models

### Form Schema (using Zod)

```typescript
const roomFormSchema = z.object({
  number: z
    .string()
    .min(1, "Room number is required")
    .max(10, "Room number too long"),
  floor: z
    .number()
    .min(1, "Floor must be at least 1")
    .max(50, "Floor cannot exceed 50"),
  type: z.enum(["AC", "Non-AC"], {
    required_error: "Room type is required",
  }),
  beds: z
    .number()
    .min(1, "At least 1 bed required")
    .max(10, "Maximum 10 beds allowed"),
  rent: z
    .number()
    .min(1, "Rent must be greater than 0")
    .max(100000, "Rent amount too high"),
});
```

### Room Creation Logic

```typescript
const createRoom = (formData: RoomFormData): Room => ({
  id: Date.now(), // Simple ID generation
  ...formData,
  occupied: 0, // New rooms start with 0 occupancy
});
```

## Error Handling

### Form Validation Errors

- **Field-level validation**: Real-time validation using React Hook Form
- **Cross-field validation**: Room number uniqueness check
- **Display**: Error messages appear below each field using FormMessage component

### Submission Errors

- **Duplicate room number**: Check against existing rooms before submission
- **Network errors**: Generic error handling for future API integration
- **Display**: Toast notifications for success/error states

### User Experience

- Form remains open on validation errors
- Clear error messages with actionable guidance
- Success feedback with automatic sheet closure

## Testing Strategy

### Unit Tests

1. **AddRoomSheet Component**:

   - Sheet opens/closes correctly
   - Props are passed correctly to child components
   - Event handlers work as expected

2. **AddRoomForm Component**:

   - Form validation works for all fields
   - Submission calls onSubmit with correct data
   - Error states display properly

3. **Form Validation**:
   - Required field validation
   - Data type validation (numbers, strings)
   - Range validation (floor, beds, rent)
   - Uniqueness validation (room number)

### Integration Tests

1. **Complete Flow**:

   - Open sheet → Fill form → Submit → Room added to list
   - Open sheet → Fill invalid data → See errors → Fix → Submit
   - Open sheet → Cancel → Sheet closes without changes

2. **Edge Cases**:
   - Duplicate room numbers
   - Boundary values (min/max floors, beds, rent)
   - Empty form submission

### Accessibility Tests

1. **Keyboard Navigation**:

   - Tab through form fields
   - Escape key closes sheet
   - Enter key submits form

2. **Screen Reader**:
   - Form labels are properly associated
   - Error messages are announced
   - Sheet title and description are accessible

## UI/UX Design Details

### Sheet Configuration

- **Side**: Right (slides in from right edge)
- **Width**: Default Shadcn/UI width (sm:max-w-sm)
- **Overlay**: Semi-transparent background overlay
- **Animation**: Smooth slide-in/out transitions

### Form Layout

```
┌─────────────────────────────────┐
│ Add New Room                    │ ← SheetHeader
│ Fill in the details below       │
├─────────────────────────────────┤
│ Room Number *                   │
│ [_______________]               │
│                                 │
│ Floor *                         │
│ [_______________]               │
│                                 │
│ Room Type *                     │
│ [AC ▼___________]               │
│                                 │
│ Number of Beds *                │
│ [_______________]               │
│                                 │
│ Monthly Rent (₹) *              │
│ [_______________]               │
├─────────────────────────────────┤
│           [Cancel] [Save Room]  │ ← SheetFooter
└─────────────────────────────────┘
```

### Visual Consistency

- Uses existing color scheme and typography
- Consistent spacing with existing forms
- Button styles match existing UI patterns
- Input field styling matches existing components

### Responsive Behavior

- Sheet width adapts to screen size
- Form fields stack vertically on all screen sizes
- Touch-friendly button sizes on mobile devices
- Proper spacing and padding for mobile interaction
