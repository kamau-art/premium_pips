import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pricing } from "@/components/pricing";

describe("Pricing", () => {
  it("uses runtime price and conservative licensing details", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ price: 750 })));
    render(<Pricing />);
    expect(await screen.findByText("£750")).toBeInTheDocument();
    expect(screen.getByText("3 trading accounts — one per platform")).toBeInTheDocument();
    expect(screen.getByText(/No refunds/)).toBeInTheDocument();
  });
});
