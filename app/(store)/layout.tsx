import type { ReactNode } from "react";
import { CartProvider } from "@/components/store/cart-context";
import { WishlistProvider } from "@/components/store/wishlist-context";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { WhatsAppFloat } from "@/components/store/whatsapp-float";
import { whatsappLink } from "@/lib/whatsapp";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <WishlistProvider>
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppFloat href={whatsappLink("Assalamualaikum! I have a question about Smart Wearz hoodies.")} />
      </WishlistProvider>
    </CartProvider>
  );
}
