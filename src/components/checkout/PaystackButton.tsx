'use client';

import { usePaystackPayment } from 'react-paystack';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface PaystackButtonProps {
  email: string;
  amount: number;
  onSuccess: (reference?: any) => void;
  onValidate: () => boolean;
}

export function PaystackButton({ email, amount, onSuccess, onValidate }: PaystackButtonProps) {
  const { toast } = useToast();

  const paystackConfig = {
    reference: (new Date()).getTime().toString(),
    email,
    amount,
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const onPaymentClose = () => {
    toast({
      variant: 'destructive',
      title: 'Payment Closed',
      description: 'The payment modal was closed.',
    });
  };

  const handlePayment = () => {
    if (onValidate()) {
      initializePayment({ onSuccess, onClose: onPaymentClose });
    }
  };

  return (
    <Button onClick={handlePayment} className="w-full">
      Pay with Paystack - ${(amount / 100).toFixed(2)}
    </Button>
  );
}
