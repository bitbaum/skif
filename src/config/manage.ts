import { defineBackOffice } from "@bitbaum/adminkit";
import { numbersScreen } from "@bitbaum/adminkit/numbers";
import { brand } from "./brand";

/**
 * The back office: @bitbaum/adminkit's five screens and Numbers, in the order
 * every product has them, then this product's own. English, like every
 * signed-in page.
 */
export const MANAGE = "/manage";

export const office = defineBackOffice({
  product: brand.name,
  screens: [
    numbersScreen(brand.name),
    {
      id: "organisations",
      title: "Organisations",
      lead: "Who asked for help with a place, how far each one is, and what is counted there.",
      adminOnly: true,
    },
    { id: "operations", title: "Operations", lead: "Bookings, incidents, complaints, mail and Protectors." },
    { id: "results", title: "Results", lead: "How well we do what we say. A bad figure is shown like a good one." },
  ],
});
