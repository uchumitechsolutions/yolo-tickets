import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Shield, CreditCard, Smartphone } from "lucide-react";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Please enter a valid email address"),
  customerPhone: z.string().min(10, "Please enter a valid phone number"),
  paymentMethod: z.enum(["mpesa", "visa"], {
    required_error: "Please select a payment method",
  }),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { items, getTotalPrice, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);

  const serviceFee = getTotalPrice() * 0.05;
  const totalWithFees = getTotalPrice() + serviceFee;

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
      customerEmail: user?.email || '',
      customerPhone: '',
      paymentMethod: "mpesa",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest('POST', '/api/orders', orderData);
      return response.json();
    },
    onSuccess: (order) => {
      clearCart();
      toast({
        title: "Order Created Successfully!",
        description: `Your order #${order.id.slice(-8)} has been created. Check your email for tickets.`,
      });
      setLocation(`/orders/${order.id}`);
    },
    onError: (error) => {
      console.error('Order creation failed:', error);
      toast({
        title: "Order Failed",
        description: "There was an error processing your order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      toast({
        title: "Cart is Empty",
        description: "Please add items to your cart before proceeding.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const orderData = {
        userId: user?.id,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        paymentMethod: data.paymentMethod,
        paymentStatus: "completed", // Mock successful payment
        items: items.map(item => ({
          ticketTypeId: item.ticketTypeId,
          quantity: item.quantity,
          unitPrice: item.price.toString(),
        })),
      };

      createOrderMutation.mutate(orderData);
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto text-center p-8">
          <CardContent className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Cart is Empty</h2>
            <p className="text-muted-foreground">
              Please add items to your cart before proceeding to checkout.
            </p>
            <Link href="/events">
              <Button data-testid="button-browse-events">
                Browse Events
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/cart">
            <Button variant="ghost" data-testid="button-back-to-cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground mt-4">Secure Checkout</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Customer Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-customer-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} data-testid="input-customer-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input 
                              type="tel" 
                              placeholder="0712345678"
                              {...field} 
                              data-testid="input-customer-phone" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-4"
                            >
                              <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:border-primary cursor-pointer">
                                <RadioGroupItem value="mpesa" id="mpesa" data-testid="radio-mpesa" />
                                <Label htmlFor="mpesa" className="flex items-center space-x-3 cursor-pointer flex-1">
                                  <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center">
                                    <Smartphone className="w-4 h-4 text-white" />
                                  </div>
                                  <div>
                                    <div className="font-medium">M-Pesa</div>
                                    <div className="text-sm text-muted-foreground">Pay with your mobile money</div>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:border-primary cursor-pointer">
                                <RadioGroupItem value="visa" id="visa" data-testid="radio-visa" />
                                <Label htmlFor="visa" className="flex items-center space-x-3 cursor-pointer flex-1">
                                  <CreditCard className="w-8 h-8 text-blue-600" />
                                  <div>
                                    <div className="font-medium">Visa Card</div>
                                    <div className="text-sm text-muted-foreground">Pay with your credit/debit card</div>
                                  </div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Security Notice */}
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-primary" />
                      <span className="font-medium text-foreground">Secure Payment</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Your payment information is encrypted and secure. We never store your payment details.
                    </p>
                  </CardContent>
                </Card>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={isProcessing || createOrderMutation.isPending}
                  data-testid="button-complete-payment"
                >
                  {isProcessing || createOrderMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Complete Secure Payment - KSH {totalWithFees.toLocaleString()}
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Order Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.ticketTypeId} className="flex justify-between text-sm" data-testid={`order-item-${item.ticketTypeId}`}>
                      <div className="flex-1">
                        <div className="font-medium text-foreground">{item.eventTitle}</div>
                        <div className="text-muted-foreground">{item.ticketTypeName} (x{item.quantity})</div>
                      </div>
                      <div className="font-medium text-foreground">
                        KSH {(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span data-testid="checkout-subtotal">KSH {getTotalPrice().toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Fee (5%)</span>
                    <span data-testid="checkout-service-fee">KSH {serviceFee.toLocaleString()}</span>
                  </div>
                  
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-lg" data-testid="checkout-total">
                        KSH {totalWithFees.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Partners */}
                <div className="pt-4 border-t border-border">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">Trusted Payment Partners</p>
                    <div className="flex items-center justify-center space-x-4 opacity-60">
                      <div className="flex items-center space-x-1">
                        <CreditCard className="w-6 h-6" />
                        <span className="font-bold text-sm">Visa</span>
                      </div>
                      <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center">
                        <span className="text-white font-bold text-xs">M-PESA</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
