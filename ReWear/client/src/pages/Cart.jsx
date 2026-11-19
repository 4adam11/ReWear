import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { ShoppingBag, Trash2, AlertTriangle } from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishListContext";
import { getItemPrice, getCartKey } from "../utils/cart";
import { thumb, PLACEHOLDER_IMAGE } from "../utils/image";
import { categoryLabel } from "../utils/catalog";
import { money } from "../utils/format";
import usePageTitle from "../hooks/usePageTitle";
import API from "../utils/api";

// Why a line in the bag can't be bought any more, if it can't (needs the listing as it is now)
const problemWith = (item, listing) => {
  if (!listing) return "This listing has been removed";
  if (item.mode === "rent") return ["rent", "both"].includes(listing.mode) ? null : "No longer available to rent";
  if (listing.status === "sold") return "Sold to someone else";
  return ["sell", "sale", "both"].includes(listing.mode) ? null : "No longer for sale";
};

// The sale price now, when it has changed since the item was added (offer prices stay as agreed)
const newPrice = (item, listing) =>
  listing && item.mode !== "rent" && !item.offerId && listing.price && listing.price !== getItemPrice(item) ? listing.price : null;

const Cart = () => {
  usePageTitle("Your bag");
  const navigate = useNavigate();
  const { cartItems = [], removeFromCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();

  // Re-check every item against the live listing: it may have sold, been withdrawn or changed price
  const [listings, setListings] = useState(null);
  const ids = [...new Set(cartItems.map((i) => i._id))].join(",");
  useEffect(() => {
    if (!ids) return;
    let live = true;
    axios
      .get(`${API}/products/by-ids?ids=${ids}`)
      .then(({ data }) => live && setListings(new Map(data.map((p) => [p._id, p]))))
      .catch(() => live && setListings(null));
    return () => {
      live = false;
    };
  }, [ids]);

  // Until the check answers (or if it fails), every line counts as buyable; the server checks again at checkout
  const check = (item) => (listings ? { problem: problemWith(item, listings.get(item._id)), price: newPrice(item, listings.get(item._id)) } : {});
  const unavailable = cartItems.filter((i) => check(i).problem);
  const buyable = cartItems.filter((i) => !check(i).problem);
  const priceOf = (item) => check(item).price ?? getItemPrice(item);
  const total = buyable.reduce((acc, item) => acc + priceOf(item), 0);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <ShoppingBag size={32} className="mx-auto text-muted" />
        <h1 className="mt-4 font-display text-2xl font-bold uppercase tracking-[0.04em]">Your bag is empty</h1>
        <p className="mt-2 text-sm text-muted">Items you add to your bag will show up here.</p>
        <Link to="/explore" className="btn btn-dark mt-6">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3 mb-5">
        <h1 className="page-title">Your bag</h1>
        <span className="text-sm text-muted">
          {cartItems.length} item{cartItems.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        <ul className="bg-white border border-line rounded-sm divide-y divide-line-soft">
          {cartItems.map((item) => {
            const key = getCartKey(item);
            const saved = wishlist.some((p) => p._id === item._id);
            const { problem, price } = check(item);

            return (
              <li key={key} className={`p-4 sm:p-5 flex gap-4 ${problem ? "bg-cream/60" : ""}`}>
                <Link to={`/product/${item._id}`} className="flex-shrink-0">
                  <img
                    src={thumb(item.image || item.images?.[0], 240) || PLACEHOLDER_IMAGE}
                    alt={item.title}
                    className={`w-20 h-[100px] sm:w-24 sm:h-[120px] rounded-sm object-cover bg-cream border border-line ${problem ? "opacity-50 grayscale" : ""}`}
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between gap-3">
                    <Link to={`/product/${item._id}`} className="text-[15px] font-semibold hover:text-brand line-clamp-2">
                      {item.title}
                    </Link>
                    <p className={`text-[15px] font-bold whitespace-nowrap nums ${problem ? "text-muted line-through" : ""}`}>{money(priceOf(item))}</p>
                  </div>

                  <p className="mt-1 text-[13px] text-muted">
                    {categoryLabel(item.category)} · Size {item.size}
                    {item.condition ? ` · ${item.condition}` : ""}
                  </p>
                  <p className="mt-1 text-[13px]">
                    {item.mode === "rent" && item.rentStart ? (
                      <>
                        <span className="font-semibold">Rental</span> · {format(parseISO(item.rentStart), "d MMM")} – {format(parseISO(item.rentEnd), "d MMM yyyy")}
                      </>
                    ) : (
                      <>
                        <span className="font-semibold">Purchase</span> · one of a kind
                      </>
                    )}
                  </p>

                  {problem && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-danger-strong">
                      <AlertTriangle size={14} />
                      {problem}
                    </p>
                  )}
                  {!problem && price && (
                    <p className="mt-2 text-[13px] text-warning-strong">
                      The seller changed the price from {money(getItemPrice(item))} to {money(price)}.
                    </p>
                  )}

                  <div className="mt-auto pt-3 flex flex-wrap gap-4 text-[13px] font-semibold">
                    <button type="button" onClick={() => removeFromCart(key)} className="inline-flex items-center gap-1.5 text-muted hover:text-danger">
                      <Trash2 size={14} />
                      Remove
                    </button>
                    {!saved && !problem && (
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(item);
                          removeFromCart(key);
                        }}
                        className="text-brand hover:underline"
                      >
                        Move to wishlist
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="bg-white border border-line rounded-sm p-5 lg:sticky lg:top-32 flex flex-col gap-4">
          <h2 className="text-base font-bold">Price details</h2>
          <dl className="nums flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Items ({buyable.length})</dt>
              <dd>{money(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd>Free</dd>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-line-soft pt-3 mt-1">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          {unavailable.length > 0 && (
            <div className="rounded-sm bg-danger-tint border border-danger-line px-3 py-2.5 text-[13px] text-danger-strong">
              {unavailable.length === 1 ? "One item" : `${unavailable.length} items`} in your bag can't be bought any more.
              <button
                type="button"
                onClick={() => unavailable.forEach((i) => removeFromCart(getCartKey(i)))}
                className="block mt-1 font-semibold underline underline-offset-2"
              >
                Remove {unavailable.length === 1 ? "it" : "them"}
              </button>
            </div>
          )}
          <button
            type="button"
            disabled={unavailable.length > 0 || buyable.length === 0}
            onClick={() =>
              navigate("/checkout", {
                state: { items: buyable.map((i) => (check(i).price ? { ...i, price: check(i).price, total: check(i).price } : i)) },
              })
            }
            className="btn btn-dark h-12"
          >
            Proceed to checkout
          </button>
          <p className="text-xs text-muted">Promo codes can be applied at checkout.</p>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
