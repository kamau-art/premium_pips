import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteNav } from "@/components/layout/site-nav";
import { SiteFooter } from "@/components/layout/site-footer";

describe("site shell", () => {
  it("renders original-style navigation and checkout CTAs", () => {
    render(<SiteNav />);
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "How It Works" })).toHaveAttribute("href", "#how-it-works");
    expect(screen.getByRole("link", { name: "Features" })).toHaveAttribute("href", "#features");
    expect(screen.getByRole("link", { name: "Strategy" })).toHaveAttribute("href", "#strategy");
    expect(screen.getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "#pricing");
    expect(screen.getAllByRole("link", { name: "Get License/Access Key" })[0]).toHaveAttribute("href", "/checkout");
    expect(screen.getByRole("link", { name: "Free Download" })).toHaveAttribute("href", "#download");
  });

  it("renders legal, platform, product, and support footer structure", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("heading", { name: "Product" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Platforms" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Legal" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Risk Disclaimer" })).toHaveAttribute("href", "/terms#terms");
    expect(screen.getByRole("link", { name: "Terms of Use" })).toHaveAttribute("href", "/terms#terms");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/terms#privacy");
    expect(screen.getByRole("link", { name: "Refund Policy" })).toHaveAttribute("href", "/terms#terms");
    expect(screen.getByText(/Trading carries significant risk of loss/)).toBeInTheDocument();
  });
});

describe("fixed theme", () => {
  it("renders no theme toggle", () => {
    render(<SiteNav />);
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
