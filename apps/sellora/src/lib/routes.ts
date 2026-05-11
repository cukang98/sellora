export const routes = {
  home: "/",
  products: "/products",
  checkout: "/checkout",
  account: "/account",
  orders: "/account/orders",
  addresses: "/account/addresses",
  signIn: "/sign-in",
  signUp: "/sign-up",
  product: (id: string) => `/products/${id}`,
};
