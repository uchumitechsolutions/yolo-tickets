import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  ticketTypeId: string;
  eventId: string;
  eventTitle: string;
  ticketTypeName: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity: number }) => void;
  removeFromCart: (ticketTypeId: string) => void;
  updateQuantity: (ticketTypeId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  cartItemsCount: number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      cartItemsCount: 0,

      addToCart: (newItem) => {
        const items = get().items;
        const existingItemIndex = items.findIndex(
          (item) => item.ticketTypeId === newItem.ticketTypeId
        );

        let newItems;
        if (existingItemIndex >= 0) {
          // Update existing item
          newItems = items.map((item, index) =>
            index === existingItemIndex
              ? { ...item, quantity: item.quantity + newItem.quantity }
              : item
          );
        } else {
          // Add new item
          newItems = [...items, newItem];
        }

        const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0);
        set({ items: newItems, cartItemsCount: totalItems });
      },

      removeFromCart: (ticketTypeId) => {
        const newItems = get().items.filter(
          (item) => item.ticketTypeId !== ticketTypeId
        );
        const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0);
        set({ items: newItems, cartItemsCount: totalItems });
      },

      updateQuantity: (ticketTypeId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(ticketTypeId);
          return;
        }

        const newItems = get().items.map((item) =>
          item.ticketTypeId === ticketTypeId ? { ...item, quantity } : item
        );
        const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0);
        set({ items: newItems, cartItemsCount: totalItems });
      },

      clearCart: () => {
        set({ items: [], cartItemsCount: 0 });
      },

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      },
    }),
    {
      name: 'yolo-tickets-cart',
      onRehydrateStorage: () => (state) => {
        if (state) {
          const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
          state.cartItemsCount = totalItems;
        }
      },
    }
  )
);
