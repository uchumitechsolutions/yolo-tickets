import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft } from "lucide-react";

export default function Cart() {
  const { items, removeFromCart, updateQuantity, getTotalPrice, getTotalItems, clearCart } = useCart();

  const serviceFee = getTotalPrice() * 0.05; // 5% service fee
  const totalWithFees = getTotalPrice() + serviceFee;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Link href="/events">
              <Button variant="ghost" data-testid="button-back-to-events">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Events
              </Button>
            </Link>
          </div>

          <Card className="max-w-md mx-auto text-center p-8">
            <CardContent className="space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <ShoppingCart className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Your Cart is Empty</h2>
              <p className="text-muted-foreground">
                Looks like you haven't added any tickets to your cart yet.
              </p>
              <Link href="/events">
                <Button className="mt-4" data-testid="button-browse-events">
                  Browse Events
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/events">
              <Button variant="ghost" data-testid="button-back-to-events">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Events
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
              <p className="text-muted-foreground">
                {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
          </div>
          
          {items.length > 0 && (
            <Button 
              variant="outline" 
              onClick={clearCart}
              data-testid="button-clear-cart"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Cart
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item.ticketTypeId} data-testid={`cart-item-${item.ticketTypeId}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1" data-testid={`item-event-title-${item.ticketTypeId}`}>
                        {item.eventTitle}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2" data-testid={`item-ticket-type-${item.ticketTypeId}`}>
                        {item.ticketTypeName}
                      </p>
                      <div className="flex items-center space-x-4">
                        <span className="font-medium text-foreground" data-testid={`item-price-${item.ticketTypeId}`}>
                          KSH {item.price.toLocaleString()} each
                        </span>
                        <Badge variant="outline" data-testid={`item-quantity-badge-${item.ticketTypeId}`}>
                          {item.quantity} {item.quantity === 1 ? 'ticket' : 'tickets'}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.ticketTypeId, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                          data-testid={`button-decrease-${item.ticketTypeId}`}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        
                        <span className="w-8 text-center font-medium" data-testid={`quantity-${item.ticketTypeId}`}>
                          {item.quantity}
                        </span>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.ticketTypeId, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                          data-testid={`button-increase-${item.ticketTypeId}`}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Item Total */}
                      <div className="text-right min-w-[100px]">
                        <div className="font-semibold text-foreground" data-testid={`item-total-${item.ticketTypeId}`}>
                          KSH {(item.price * item.quantity).toLocaleString()}
                        </div>
                      </div>

                      {/* Remove Button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.ticketTypeId)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-remove-${item.ticketTypeId}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({getTotalItems()} items)</span>
                    <span data-testid="subtotal">KSH {getTotalPrice().toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Fee (5%)</span>
                    <span data-testid="service-fee">KSH {serviceFee.toLocaleString()}</span>
                  </div>
                  
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-lg" data-testid="total-amount">
                        KSH {totalWithFees.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4">
                  <Link href="/checkout">
                    <Button className="w-full" size="lg" data-testid="button-checkout">
                      Proceed to Checkout
                    </Button>
                  </Link>
                  
                  <Link href="/events">
                    <Button variant="outline" className="w-full" data-testid="button-continue-shopping">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>

                {/* Security Notice */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 mt-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-xs">✓</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">Secure Checkout</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your payment information is encrypted and secure
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
