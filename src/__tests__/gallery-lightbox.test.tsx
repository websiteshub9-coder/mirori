import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { GalleryLightbox } from "@/features/gallery/components/gallery-lightbox";
import type { GalleryItemContent } from "@/types/content";

function item(id: string, title: string): GalleryItemContent {
  return {
    _id: id,
    title,
    approvalStatus: "approved",
    media: {
      source: "sanity",
      sanityImage: {
        alt: `${title} alt`,
        asset: {
          _id: `image-${id}`,
          url: `https://cdn.sanity.io/images/demo/production/${id}.jpg`,
          metadata: { dimensions: { width: 1200, height: 1600 } },
        },
      },
    },
  };
}

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("GalleryLightbox", () => {
  it("renders a floating glass dialog with title and counter", () => {
    render(
      <GalleryLightbox
        items={[item("a", "Sparkler send-off"), item("b", "Crowd energy")]}
        index={0}
        onClose={vi.fn()}
        onChangeIndex={vi.fn()}
      />,
    );

    expect(screen.getByText("Sparkler send-off")).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close gallery preview" })).toBeInTheDocument();
  });

  it("navigates with next/previous controls", () => {
    const onChangeIndex = vi.fn();
    render(
      <GalleryLightbox
        items={[item("a", "One"), item("b", "Two")]}
        index={0}
        onClose={vi.fn()}
        onChangeIndex={onChangeIndex}
      />,
    );

    const nextButtons = screen.getAllByRole("button", { name: "Next photograph" });
    fireEvent.click(nextButtons[nextButtons.length - 1]!);
    expect(onChangeIndex).toHaveBeenCalledWith(1);
  });

  it("hides navigation when only one photograph is present", () => {
    render(
      <GalleryLightbox
        items={[item("solo", "Only one")]}
        index={0}
        onClose={vi.fn()}
        onChangeIndex={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: "Next photograph" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous photograph" })).not.toBeInTheDocument();
  });

  it("closes from the close control", () => {
    const onClose = vi.fn();
    render(
      <GalleryLightbox
        items={[item("a", "Sparkler send-off")]}
        index={0}
        onClose={onClose}
        onChangeIndex={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close gallery preview" }));
    expect(onClose).toHaveBeenCalled();
  });
});
