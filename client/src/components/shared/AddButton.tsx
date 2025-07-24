import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface AddButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
  icon?: React.ReactNode;
}

export function AddButton({ 
  label, 
  onClick, 
  variant = 'default', 
  size = 'default',
  className = '',
  icon
}: AddButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant={variant}
      size={size}
      className={`flex items-center gap-2 ${className}`}
    >
      {icon || <Plus className="w-4 h-4" />}
      {label}
    </Button>
  );
}