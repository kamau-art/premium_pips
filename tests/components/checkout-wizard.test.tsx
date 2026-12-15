import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutWizard } from "@/components/checkout/checkout-wizard";
import { checkoutOptions } from "@/lib/checkout-options";
import { CHECKOUT_SESSION_KEY } from "@/lib/checkout-session";

vi.mock("qrcode", () => ({ default: { toDataURL: vi.fn(async () => "data:image/png;base64,test") } }));

function mockCheckoutFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/settings") return Response.json({ price: 500, telegramUrl: "", whatsappUrl: "", holdMinutes: 45, androidUrl: "" });
    if (url === "/api/checkout/options") return Response.json({ options: checkoutOptions });
    if (url === "/api/checkout/rate") return Response.json({ usdPerGbp: 1.2957 });
    if (url === "/api/checkout/address") {
      return Response.json({
        address: "payment-address",
        amountText: "0.01 BTC",
        amount: "0.01 BTC",
        amountUsd: 647.85,
        orderRef: "ORDER-1",
        ref: "ORDER-1",
        paymentReference: "PAY-1",
        paymentUri: "bitcoin:payment-address?amount=0.01",
        memo: null,
        expiresAt: Date.now() + 60_000,
      });
    }
    if (url === "/api/orders") return Response.json({ ref: "ORDER-1", orderRef: "ORDER-1" });
    return Response.json({ error: `Unexpected ${url} ${init?.method ?? "GET"}` }, { status: 500 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("CheckoutWizard", () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

  it("renders all four printed-checkout steps, summary, terms, help, and risk language", async () => {
    mockCheckoutFetch();
    render(<CheckoutWizard />);
    expect(await screen.findByRole("heading", { name: "Choose how to pay" })).toBeInTheDocument();
    expect(screen.getByText("Order summary")).toBeInTheDocument();
    expect(screen.getByText("£500")).toBeInTheDocument();
    expect(screen.getByText("Method")).toBeInTheDocument();
    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Pay")).toBeInTheDocument();
    expect(screen.getByText("Confirm")).toBeInTheDocument();
    expect(screen.getByText(/Trading carries a high risk of loss/)).toBeInTheDocument();
    expect(screen.getByText(/never ask for your password, seed phrase or private key/i)).toBeInTheDocument();
  });

  it("supports exact payment, delivery, QR, TXID confirmation, order reference, and persistence", async () => {
    const fetchMock = mockCheckoutFetch();
    render(<CheckoutWizard />);
    const user = userEvent.setup();
    await screen.findByRole("heading", { name: "Choose how to pay" });

    await user.click(screen.getByRole("radio", { name: /Bitcoin BTC/ }));
    await user.click(screen.getByRole("radio", { name: /^Bitcoin$/ }));
    expect(screen.getByText("$647.85 worth of BTC")).toBeInTheDocument();
    expect(screen.getByText("1 GBP = 1.2957 USD")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Continue/ }));

    expect(screen.getByRole("heading", { name: "Where should your key go?" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Email address"), "customer@example.com");
    await user.click(screen.getByRole("button", { name: "Preview the delivery message" }));
    expect(screen.getByText(/SBK|PP-/)).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /I accept the license, refund and privacy terms/ }));
    await user.click(screen.getByRole("button", { name: /Create payment order/ }));

    expect(screen.getByRole("heading", { name: "Send your payment" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Generate address/ }));
    expect(await screen.findByText("payment-address")).toBeInTheDocument();
    expect(screen.getByText(/Payment reference/)).toBeInTheDocument();
    expect(screen.getByText("PAY-1")).toBeInTheDocument();
    expect(screen.getByText("0.01 BTC")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: /QR code for the BTC address/ })).toBeInTheDocument();
    expect(screen.getByText(/Send only BTC on Bitcoin/)).toBeInTheDocument();
    expect(screen.getByText(/Check the coin, network and amount before you send/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Copy address/ }));
    await user.click(screen.getByRole("button", { name: /I have paid/ }));

    expect(screen.getByRole("heading", { name: "Confirm your payment" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Transaction ID (TXID)"), "a".repeat(64));
    await user.click(screen.getByRole("button", { name: /Submit for review/ }));

    expect(await screen.findByRole("heading", { name: "Submitted for review" })).toBeInTheDocument();
    expect(screen.getByText("ORDER-1")).toBeInTheDocument();
    expect(screen.getByText(/customer@example.com/)).toBeInTheDocument();

    const orderCall = fetchMock.mock.calls.find(([input]) => String(input) === "/api/orders");
    expect(orderCall).toBeDefined();
    const body = JSON.parse(String(orderCall?.[1]?.body));
    expect(body).toMatchObject({ coin: "btc", network: "Bitcoin", address: "payment-address", amountText: "0.01 BTC", orderRef: "ORDER-1", paymentReference: "PAY-1", delivery: "email", contact: "customer@example.com", agreedTerms: true });
    expect(JSON.parse(localStorage.getItem(CHECKOUT_SESSION_KEY) ?? "{}").orderRef).toBe("ORDER-1");
  }, 15_000);
});
