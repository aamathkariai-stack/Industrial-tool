import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomePlatformShell } from "@/components/HomePlatformShell";
import { WorkspaceProvider } from "@/components/providers/WorkspaceProvider";

function renderWithProvider() {
  return render(
    <WorkspaceProvider>
      <HomePlatformShell />
    </WorkspaceProvider>
  );
}

describe("HomePlatformShell (Phase 1 Responsive Homepage)", () => {
  it("renders the required hero headline and primary CTAs", () => {
    renderWithProvider();
    expect(
      screen.getByRole("heading", {
        name: /Powering the Future of Manufacturing\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Explore Products/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Request a Quote/i })
    ).toBeInTheDocument();
  });

  it("switches compatible tooling when selecting a machine component", () => {
    renderWithProvider();

    const connectivitySection = document.getElementById("connectivity");
    expect(connectivitySection).not.toBeNull();
    if (!connectivitySection) return;

    // Default spindle component shows BT40 Hydraulic Expansion Chuck inside connectivity panel
    expect(
      within(connectivitySection).getByText(
        /BT40 High-Torque Hydraulic Expansion Chuck/i
      )
    ).toBeInTheDocument();

    // Select Rotary Trunnion Table component
    const trunnionButtons = within(connectivitySection).getAllByRole("button", {
      name: /5-Axis Rotary Trunnion Table/i,
    });
    fireEvent.click(trunnionButtons[0]);

    expect(
      within(connectivitySection).getByText(
        /5-Axis Self-Centering Zero-Point Vise 125mm/i
      )
    ).toBeInTheDocument();
  });

  it("filters featured catalogue by SKU/search and updates Cart & RFQ Basket counts", () => {
    renderWithProvider();

    const filterInput = screen.getByLabelText(/Filter featured products/i);
    fireEvent.change(filterInput, { target: { value: "KRN-HLD-BT40H12" } });

    const catalogueSection = document.getElementById("catalogue");
    expect(catalogueSection).not.toBeNull();
    if (!catalogueSection) return;

    expect(
      within(catalogueSection).getByText(/Showing 1 of 13 Demo SKUs/i)
    ).toBeInTheDocument();

    const addToCartBtn = within(catalogueSection).getByRole("button", {
      name: /Add to Cart/i,
    });
    fireEvent.click(addToCartBtn);

    const addToRfqBtn = within(catalogueSection).getByRole("button", {
      name: /Add to RFQ/i,
    });
    fireEvent.click(addToRfqBtn);

    // Header counters should reflect 1 item in Cart and 1 in RFQ Basket
    const header = document.querySelector("header");
    expect(header).not.toBeNull();
    if (!header) return;

    const cartButton = within(header).getByRole("button", { name: /Cart/i });
    const rfqButton = within(header).getByRole("button", {
      name: /RFQ Basket/i,
    });
    expect(cartButton).toHaveTextContent("1");
    expect(rfqButton).toHaveTextContent("1");
  });
});
