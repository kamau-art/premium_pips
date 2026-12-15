import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SignInGuidePage from "@/app/sign-in-guide/page";
import SettingsOverviewPage from "@/app/settings-overview/page";
import TermsPage from "@/app/terms/page";

describe("SignInGuidePage", () => {
  it("contains all seven original sign-in steps", () => {
    render(<SignInGuidePage />);
    expect(screen.getByRole("heading", { name: "Sign in your broker account in seven steps." })).toBeInTheDocument();
    const items = screen.getAllByRole("listitem").filter((item) => item.className.includes("border-t"));
    expect(items).toHaveLength(7);
    for (const text of [
      "Choose your Broker. The list has a search box. If yours is missing, ask the admin to add the account on the site.",
      "Choose your Platform, for example MetaTrader 5.",
      "Under Where the bot is running, pick Windows, Android, iOS or macOS. Windows and macOS open a short install guide.",
      "Type the Broker Account ID. It takes digits only.",
      "Choose the Broker Server Name, or type it in the search box if it isn't listed.",
      "Type the Licence/Access code. It is hidden, and the eye icon shows or hides it.",
      "Press Sign in. The button stays at the bottom of the screen.",
    ]) expect(screen.getByText(text)).toBeInTheDocument();
  });
});

describe("SettingsOverviewPage", () => {
  it("matches the original bot controls, fields, symbols, and save/discard flow", () => {
    render(<SettingsOverviewPage />);
    expect(screen.getByRole("heading", { name: "How to configure the bot on the Bot page." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bot controls" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sizing, timeline and levels" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Symbols" })).toBeInTheDocument();
    for (const field of [
      "Base balance", "Lot size per position", "Positions per setup", "Max open setups", "Ticket cap (typing it sets Max open setups)", "Take profit and Stop loss in pips", "Take profit ladder, for example 1,2,3", "Confirm move before entry", "Cooldown", "Rest after every N setups",
    ]) expect(screen.getByText(field)).toBeInTheDocument();
    expect(screen.getByText(/Changed fields enable Save Configuration. Discard puts the old values back. The bot uses the new values straight away./)).toBeInTheDocument();
  });
});

describe("TermsPage", () => {
  it("has terms, privacy, refund, risk, sensitive-data, and legal-review sections with anchors", () => {
    const { container } = render(<TermsPage />);
    expect(container.querySelector("#terms")).toBeInTheDocument();
    expect(container.querySelector("#privacy")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Terms of use" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Privacy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Risk disclaimer" })).toBeInTheDocument();
    expect(screen.getByText(/Draft for professional legal review/)).toBeInTheDocument();
    expect(screen.getByText(/No room for errors; only exact, correct payments are accepted./)).toBeInTheDocument();
    expect(screen.getAllByText(/No refunds./).length).toBeGreaterThan(0);
    expect(screen.getByText(/One per MT4, one per MT5, and one per cTrader/)).toBeInTheDocument();
    expect(screen.getByText(/never ask for your private keys, seed phrases or trading password/i)).toBeInTheDocument();
  });
});
