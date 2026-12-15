import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Premium Pips homepage", () => {
  it("contains every original homepage section", async () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Micro-reversals, fully automated." })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Live market prices" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "The shape of one scalp." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Live on your account in four moves." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Built for the gaps between candlesticks." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What happens inside every single trade." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "One price. No clock ticking." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Every platform. Nothing to pay yet." })).toBeInTheDocument();

    for (const title of [
      "Reversal Detection",
      "Trades Every Few Seconds",
      "Defined Risk on Every Order",
      "AI-Driven Engine",
      "Full Trade History",
      "Multi-Platform Support",
    ]) expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();

    for (const phase of ["Scan", "Detect", "Enter", "Protect", "Exit", "Cooldown"]) {
      expect(screen.getByRole("heading", { name: phase })).toBeInTheDocument();
    }
  });
});
