import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SiteNav } from "@/components/layout/site-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { ThemeToggle } from "@/components/layout/theme-toggle";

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

describe("theme toggle", () => {
  it("switches between daylight and dark and persists the choice", async () => {
    document.documentElement.setAttribute("data-theme", "daylight");
    localStorage.clear();
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole("switch", { name: "Switch to dark theme" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");

    await userEvent.click(screen.getByRole("switch", { name: "Switch to daylight theme" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("daylight");
    expect(localStorage.getItem("theme")).toBe("daylight");
  });
});
