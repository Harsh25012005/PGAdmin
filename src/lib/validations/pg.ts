import { z } from "zod";

export const pgFormSchema = z.object({
  // Basic Information
  name: z.string().min(1, "PG name is required").max(100, "PG name must be less than 100 characters"),
  address: z.string().min(1, "Address is required").max(200, "Address must be less than 200 characters"),
  city: z.string().min(1, "City is required").max(50, "City must be less than 50 characters"),
  state: z.string().min(1, "State is required").max(50, "State must be less than 50 characters"),
  pincode: z.string().regex(/^\d{6}$/, "PIN code must be exactly 6 digits"),
  
  // Building Details
  totalFloors: z.number().min(1, "Must have at least 1 floor").max(50, "Cannot exceed 50 floors"),
  totalRooms: z.number().min(1, "Must have at least 1 room").max(500, "Cannot exceed 500 rooms"),
  propertyType: z.enum(['boys', 'girls', 'coed'], {
    required_error: "Please select a property type"
  }),
  builtUpArea: z.number().positive("Built-up area must be positive").optional(),
  
  // Amenities
  amenities: z.array(z.string()).default([]),
  additionalAmenities: z.string().max(500, "Additional amenities must be less than 500 characters").optional(),
  furnishingStatus: z.enum(['fully-furnished', 'semi-furnished', 'unfurnished'], {
    required_error: "Please select furnishing status"
  }),
  
  // Contact Details
  managerName: z.string().min(1, "Manager name is required").max(100, "Manager name must be less than 100 characters"),
  contactPhone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  email: z.string().email("Please enter a valid email address"),
  monthlyRentRange: z.string().max(50, "Rent range must be less than 50 characters").optional()
});

export type PGFormData = z.infer<typeof pgFormSchema>;