import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignInDialog } from "@/components/sign-in-dialog";

describe("SignInDialog", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the original fields and ported broker/platform/server data", async () => {
    render(<SignInDialog open onClose={() => {}} />);

    expect(screen.getByRole("dialog", { name: "Sign up" })).toBeInTheDocument();
    expect(screen.getByLabelText("Broker")).toBeInTheDocument();
    expect(screen.getByLabelText("Platform")).toBeInTheDocument();
    expect(screen.getByText("Where the bot is running")).toBeInTheDocument();
    expect(screen.getByLabelText("Broker Account ID")).toBeInTheDocument();
    expect(screen.getByLabelText("Broker Server Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Licence/Access code")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Get code" })).toHaveAttribute("href", "/checkout");

    await userEvent.click(screen.getByLabelText("Broker"));
    expect(screen.getByRole("option", { name: "IC Markets" })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Broker"), "IC Markets");
    expect(screen.getByRole("option", { name: "IC Markets" })).toBeInTheDocument();
  });

  it("strips non-digits from account IDs and reveals the license field", async () => {
    render(<SignInDialog open onClose={() => {}} />);
    const account = screen.getByLabelText("Broker Account ID");
    await userEvent.type(account, "51A234567");
    expect(account).toHaveValue("51234567");

    const code = screen.getByLabelText("Licence/Access code");
    expect(code).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "Show licence/access code" }));
    expect(code).toHaveAttribute("type", "text");
  });

  it("shows the original Windows install guide when needed", async () => {
    render(<SignInDialog open onClose={() => {}} initialWhere="Windows" />);
    expect(screen.getByText("Install the EA in MT5 first")).toBeInTheDocument();
    expect(screen.getByText("Open MetaEditor (F4).")).toBeInTheDocument();
    expect(screen.getByText("Compile the EA (F7).")).toBeInTheDocument();
    expect(screen.getByText("Load it in MT5.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByText("Install the EA in MT5 first")).not.toBeInTheDocument();
  });

  async function completeForm() {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Broker"), "IC Markets");
    await user.click(screen.getByRole("option", { name: "IC Markets" }).querySelector("button")!);
    await user.type(screen.getByLabelText("Platform"), "MetaTrader 5");
    await user.click(screen.getByRole("option", { name: "MetaTrader 5" }).querySelector("button")!);
    await user.click(screen.getByRole("radio", { name: "Windows" }));
    await user.click(screen.getByRole("button", { name: "Got it" }));
    await user.type(screen.getByLabelText("Broker Account ID"), "51234567");
    await user.type(screen.getByLabelText("Broker Server Name"), "ICMarketsSC-MT5");
    await user.click(screen.getByRole("option", { name: "ICMarketsSC-MT5" }).querySelector("button")!);
    await user.type(screen.getByLabelText("Licence/Access code"), "PP-AAAA-BBBB-CCCC");
  }

  it("submits only verification data and shows contact admin after valid verification", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ valid: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<SignInDialog open onClose={() => {}} />);
    await completeForm();
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("CORRECT ACCESS CODE ENTERED. CONTACT ADMIN FOR SERVICE BOT ACTIVATION")).toBeInTheDocument();
    expect(screen.getByText(/Contact on Telegram/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/access/verify",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ code: "PP-AAAA-BBBB-CCCC" }) }),
    );
  });

  it("shows the original invalid-access error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ valid: false }), { status: 200 })));
    render(<SignInDialog open onClose={() => {}} />);
    await completeForm();
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Access code not accepted. Check it and try again.")).toBeInTheDocument();
  });
});
