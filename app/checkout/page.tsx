import type { Metadata } from "next";
import { CheckoutWizard } from "@/components/checkout/checkout-wizard";

export const metadata: Metadata = { title: "Checkout", description: "One-time Premium Pips lifetime license checkout with exact crypto payment instructions." };

export default function CheckoutPage() { return <CheckoutWizard />; }
