"use client";

import { Menu, Search, ShoppingCart, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { EXPLODED_ANCHOR_ID, useShop } from "@/components/shop-provider";
import { cartCount } from "@/lib/cart";
import { CartDialog } from "./cart-dialog";
import { ABOUT_ANCHOR_ID } from "./about-section";
import { ContactDialog } from "./info-dialogs";
import { SearchDialog } from "./search-dialog";

type DialogName = "search" | "cart" | "contact";

type NavItem = { label: string } & ({ href: string } | { dialog: DialogName });

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Bosh sahifa", href: "#bosh-sahifa" },
  { label: "Komponentlar", href: `#${EXPLODED_ANCHOR_ID}` },
  { label: "Biz haqimizda", href: `#${ABOUT_ANCHOR_ID}` },
  { label: "Aloqa", dialog: "contact" },
];

const ICON_BUTTON =
  "relative grid size-11 place-items-center text-white/80 transition-colors hover:text-pink-soft";

export function SiteHeader({ logo }: { logo: ReactNode }) {
  const { cart, select } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogName | null>(null);
  const count = cartCount(cart);

  const followLink = () => {
    setMenuOpen(false);
    select(null);
  };
  const openDialog = (name: DialogName) => {
    setMenuOpen(false);
    setDialog(name);
  };
  const closeDialog = () => setDialog(null);

  const renderNavItem = (item: NavItem, className: string) =>
    "href" in item ? (
      <a key={item.label} href={item.href} onClick={followLink} className={className}>
        {item.label}
      </a>
    ) : (
      <button
        key={item.label}
        type="button"
        onClick={() => openDialog(item.dialog)}
        className={className}
      >
        {item.label}
      </button>
    );

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-ink/55 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 md:px-10">
        <a
          href="#bosh-sahifa"
          onClick={followLink}
          aria-label="UPGRADE, bosh sahifa"
          className="mr-8 flex shrink-0 items-center"
        >
          {logo}
        </a>

        <nav aria-label="Asosiy" className="hidden gap-9 md:flex">
          {NAV_ITEMS.map((item) =>
            renderNavItem(
              item,
              "relative py-2 text-sm text-white/70 transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-pink after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100",
            ),
          )}
        </nav>

        <div className="-mr-3 flex items-center">
          <button
            type="button"
            aria-label="Qidirish"
            className={ICON_BUTTON}
            onClick={() => openDialog("search")}
          >
            <Search size={19} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            aria-label={`Savat, ${count} ta mahsulot`}
            className={ICON_BUTTON}
            onClick={() => openDialog("cart")}
          >
            <ShoppingCart size={19} strokeWidth={1.6} />
            {count > 0 && (
              <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-pink px-1 text-[10px] font-bold text-ink">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label={menuOpen ? "Menyuni yopish" : "Menyuni ochish"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={`${ICON_BUTTON} md:hidden`}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} strokeWidth={1.6} /> : <Menu size={21} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobil"
          className="border-t border-white/[0.07] px-5 pb-6 pt-2 md:hidden"
        >
          {NAV_ITEMS.map((item) =>
            renderNavItem(
              item,
              "font-wide block border-b border-white/[0.07] py-4 text-xl font-semibold w-full text-left",
            ),
          )}
        </nav>
      )}

      <SearchDialog open={dialog === "search"} onClose={closeDialog} />
      <CartDialog open={dialog === "cart"} onClose={closeDialog} />
      <ContactDialog open={dialog === "contact"} onClose={closeDialog} />
    </header>
  );
}
