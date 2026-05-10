import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AddPGForm from './AddPGForm';
import { PGFormData } from '@/lib/validations/pg';
import { toast } from 'sonner';

interface AddPGDialogProps {
  onPGAdded?: (pgData: PGFormData) => void;
}

const AddPGDialog: React.FC<AddPGDialogProps> = ({ onPGAdded }) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: PGFormData) => {
    setIsSubmitting(true);
    try {
      // Mock API call - replace with actual API integration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('PG Data:', data);
      
      // Call the callback if provided
      if (onPGAdded) {
        onPGAdded(data);
      }
      
      // Show success message
      toast.success('PG added successfully!');
      
      // Close dialog
      setOpen(false);
    } catch (error) {
      console.error('Error adding PG:', error);
      toast.error('Failed to add PG. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200">
          <Plus className="h-4 w-4" />
          Add New PG
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New PG Property</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new PG property to your dashboard.
          </DialogDescription>
        </DialogHeader>
        <AddPGForm 
          onSubmit={handleSubmit} 
          onCancel={() => setOpen(false)}
          isSubmitting={isSubmitting} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default AddPGDialog;