import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TicketType } from "@shared/schema";
import { Minus, Plus } from "lucide-react";

interface TicketSelectorProps {
  ticketTypes: TicketType[];
  onAddToCart: (ticketTypeId: string, quantity: number) => void;
}

interface TicketSelection {
  [ticketTypeId: string]: number;
}

export default function TicketSelector({ ticketTypes, onAddToCart }: TicketSelectorProps) {
  const [selections, setSelections] = useState<TicketSelection>({});

  const updateQuantity = (ticketTypeId: string, quantity: number) => {
    setSelections(prev => ({
      ...prev,
      [ticketTypeId]: Math.max(0, quantity)
    }));
  };

  const getTotalQuantity = () => {
    return Object.values(selections).reduce((sum, qty) => sum + qty, 0);
  };

  const getTotalPrice = () => {
    return ticketTypes.reduce((sum, ticket) => {
      const quantity = selections[ticket.id] || 0;
      return sum + (parseFloat(ticket.price) * quantity);
    }, 0);
  };

  const handleAddToCart = () => {
    Object.entries(selections).forEach(([ticketTypeId, quantity]) => {
      if (quantity > 0) {
        onAddToCart(ticketTypeId, quantity);
      }
    });
    setSelections({});
  };

  const hasSelections = getTotalQuantity() > 0;

  return (
    <div className="space-y-6">
      {/* Ticket Types */}
      <div className="space-y-4">
        {ticketTypes.map((ticket) => {
          const quantity = selections[ticket.id] || 0;
          const isAvailable = ticket.availableQuantity > 0;
          const price = parseFloat(ticket.price);

          return (
            <Card 
              key={ticket.id} 
              className={`border transition-colors ${
                quantity > 0 ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
              } ${!isAvailable ? 'opacity-50' : ''}`}
              data-testid={`ticket-type-${ticket.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-foreground" data-testid={`ticket-name-${ticket.id}`}>
                        {ticket.name}
                      </h3>
                      {!isAvailable && (
                        <Badge variant="destructive" className="text-xs">
                          Sold Out
                        </Badge>
                      )}
                    </div>
                    {ticket.description && (
                      <p className="text-sm text-muted-foreground mb-2" data-testid={`ticket-description-${ticket.id}`}>
                        {ticket.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <div>
                        {price === 0 ? (
                          <span className="text-lg font-bold text-green-600" data-testid={`ticket-price-${ticket.id}`}>
                            FREE
                          </span>
                        ) : (
                          <span className="text-lg font-bold text-foreground" data-testid={`ticket-price-${ticket.id}`}>
                            KSH {price.toLocaleString()}
                          </span>
                        )}
                        <div className="text-xs text-muted-foreground" data-testid={`ticket-available-${ticket.id}`}>
                          {ticket.availableQuantity} available
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(ticket.id, quantity - 1)}
                      disabled={quantity <= 0 || !isAvailable}
                      className="h-8 w-8 p-0"
                      data-testid={`button-decrease-${ticket.id}`}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    
                    <span 
                      className="w-8 text-center font-medium"
                      data-testid={`quantity-${ticket.id}`}
                    >
                      {quantity}
                    </span>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(ticket.id, quantity + 1)}
                      disabled={!isAvailable || quantity >= ticket.availableQuantity}
                      className="h-8 w-8 p-0"
                      data-testid={`button-increase-${ticket.id}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {quantity > 0 && (
                    <div className="text-right">
                      <div className="font-semibold text-foreground" data-testid={`subtotal-${ticket.id}`}>
                        KSH {(price * quantity).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Cart Summary */}
      {hasSelections && (
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Tickets</span>
                <span className="font-medium" data-testid="cart-total-tickets">
                  {getTotalQuantity()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">Total Amount</span>
                <span className="text-xl font-bold text-foreground" data-testid="cart-total-price">
                  KSH {getTotalPrice().toLocaleString()}
                </span>
              </div>

              <Button 
                className="w-full"
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                Add to Cart
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Service Fee Notice */}
      <div className="text-xs text-muted-foreground text-center">
        Service fees may apply at checkout
      </div>
    </div>
  );
}
