import { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from "react";

export interface CartItem {
  sku: string;
  name: string;
  roast: string;
  price: number;
  accent: string;
  qty: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  checkoutOpen: boolean;
}

type Action =
  | { type: "ADD"; item: Omit<CartItem, "qty"> }
  | { type: "REMOVE"; sku: string }
  | { type: "UPDATE_QTY"; sku: string; qty: number }
  | { type: "CLEAR" }
  | { type: "OPEN_CART" }
  | { type: "CLOSE_CART" }
  | { type: "OPEN_CHECKOUT" }
  | { type: "CLOSE_CHECKOUT" };

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case "ADD": {
      const existing = state.items.find((i) => i.sku === action.item.sku);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.sku === action.item.sku ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case "REMOVE":
      return { ...state, items: state.items.filter((i) => i.sku !== action.sku) };
    case "UPDATE_QTY":
      return {
        ...state,
        items:
          action.qty <= 0
            ? state.items.filter((i) => i.sku !== action.sku)
            : state.items.map((i) => (i.sku === action.sku ? { ...i, qty: action.qty } : i)),
      };
    case "CLEAR":
      return { ...state, items: [] };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "CLOSE_CART":
      return { ...state, isOpen: false };
    case "OPEN_CHECKOUT":
      return { ...state, checkoutOpen: true, isOpen: false };
    case "CLOSE_CHECKOUT":
      return { ...state, checkoutOpen: false };
    default:
      return state;
  }
}

function load(): CartState {
  try {
    const raw = localStorage.getItem("tenbin-cart");
    if (raw) {
      const parsed = JSON.parse(raw);
      return { items: parsed.items ?? [], isOpen: false, checkoutOpen: false };
    }
  } catch {}
  return { items: [], isOpen: false, checkoutOpen: false };
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  checkoutOpen: boolean;
  addItem: (item: Omit<CartItem, "qty">) => void;
  removeItem: (sku: string) => void;
  updateQty: (sku: string, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  total: () => number;
  count: () => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    localStorage.setItem("tenbin-cart", JSON.stringify({ items: state.items }));
  }, [state.items]);

  const addItem = useCallback((item: Omit<CartItem, "qty">) => dispatch({ type: "ADD", item }), []);
  const removeItem = useCallback((sku: string) => dispatch({ type: "REMOVE", sku }), []);
  const updateQty = useCallback((sku: string, qty: number) => dispatch({ type: "UPDATE_QTY", sku, qty }), []);
  const clearCart = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const openCart = useCallback(() => dispatch({ type: "OPEN_CART" }), []);
  const closeCart = useCallback(() => dispatch({ type: "CLOSE_CART" }), []);
  const openCheckout = useCallback(() => dispatch({ type: "OPEN_CHECKOUT" }), []);
  const closeCheckout = useCallback(() => dispatch({ type: "CLOSE_CHECKOUT" }), []);
  const total = useCallback(() => state.items.reduce((s, i) => s + i.price * i.qty, 0), [state.items]);
  const count = useCallback(() => state.items.reduce((s, i) => s + i.qty, 0), [state.items]);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isOpen: state.isOpen,
        checkoutOpen: state.checkoutOpen,
        addItem, removeItem, updateQty, clearCart,
        openCart, closeCart, openCheckout, closeCheckout,
        total, count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartStore() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCartStore must be used inside CartProvider");
  return ctx;
}
